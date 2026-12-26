---
marp: true
theme: minimalist
paginate: true
math: katex
---

<!-- _class: lead -->
<!-- _paginate: false -->

# One seat, two buyers

What happens when a payment arrives one second late?

<!-- Ask the audience to pick a side before showing the timeline. This is a fictional ticket sale for a single show. -->

---

<!-- header: '01 / Seat holds' -->

## The last seat in the house

| Time | Event | Hold ID |
| :--- | :--- | :---: |
| 19:00:00 | Mia holds seat A12 for two minutes. | `H1` |
| 19:02:00 | Leo claims A12 as Mia’s hold expires. | `H2` |
| 19:02:01 | The box office learns that Mia paid. | `H1` |

<!-- The payment processor can collect money before the box office hears about it. Which clock should decide who gets the seat? -->

---

## Does Mia get a ticket?

The box office checks the hold when it processes the payment.

* At **19:02:00**, Mia’s hold ends. The deadline itself is too late.
* At **19:02:01**, Leo holds A12. He still has to pay for it.
* Mia gets **one refund**, even if the same receipt arrives twice.

<!-- Reveal each point separately. Ask what would go wrong if the box office checked only the seat number. -->

---

## When can A12 change hands?

An expired hold makes the seat available again. A sale is final.

```mermaid
stateDiagram-v2
    accDescr: A free seat can be held. An expired hold returns it to Free. A matching payment before the deadline moves it to Sold, a terminal state.
    direction LR
    Held --> Sold: Pay in time
    Free --> Held: Claim
    Held --> Free: Timeout
    [*] --> Free
```

<!-- Free is a derived state. No timer has to clear the row before the next buyer can claim it. -->

---

## Claim the seat in one write

SQLite returns a row only if the buyer wins the hold.

```sql
UPDATE seat
SET hold_id = :hold, expires_at = :now + 120
WHERE id = :seat AND sold = 0
  AND (hold_id IS NULL OR expires_at <= :now)
RETURNING hold_id, expires_at;
```

<!-- Use SQLite 3.35 or later. Each claim gets a fresh hold ID. Bind :now to server time in whole seconds after acquiring the write lock. The seat ID is unique within this show. -->

---

## Why Leo’s second attempt works

Leo asks for A12 at 19:00 and again exactly two minutes later.

```mermaid
sequenceDiagram
    accDescr: Mia gets hold H1 until 19:02. Leo’s first request fails. At 19:02 he retries and gets H2 until 19:04.
    participant Mia
    participant Store as Seat store
    participant Leo
    Mia->>Store: Claim A12
    Store-->>Mia: H1 until 19:02
    Leo->>Store: Claim A12
    Store-->>Leo: Taken
    Leo->>Store: Retry at 19:02
    Store-->>Leo: H2 until 19:04
```

---

<!-- header: '02 / Payments and retries' -->

## Match the payment to the hold

A receipt for `H1` must never turn Leo’s `H2` into a sale.

```sql
UPDATE seat
SET sold = 1
WHERE id = :seat AND sold = 0
  AND hold_id = :hold AND expires_at > :now
RETURNING id;
```

<!-- Only run this statement for a new, verified payment ID. Without the prior lookup, a duplicate success would find a sold seat and wrongly trigger a refund. -->

---

## Check for a duplicate before selling

Look up the payment ID first. A repeat gets the original decision.

```mermaid
flowchart LR
    accDescr: Look up the payment ID. Return the saved result for a duplicate. Otherwise attempt the sale, queue a ticket if one row changed, or queue a refund if none changed.
    D{Seen ID?} -->|Yes| R(Saved result)
    D -->|No| S(Try sale)
    S -->|1 row| T(Queue ticket)
    S -->|0 rows| F(Queue refund)
```

<!-- A duplicate means the same payment ID, not another charge for the same seat. Only the two new-payment branches create work. -->

---

## Keep the full payment history

Each payment has its own delivery job, even for the same seat.

```mermaid
erDiagram
    accDescr: A seat has zero or more payments. Each payment has exactly one job. The payment ID is also the primary key of the job, preventing a second job for the same payment.
    SEAT ||--o{ PAYMENT : receives
    JOB ||--|| PAYMENT : fulfills
    SEAT {
        text id PK
        text hold_id
        int expires_at
        int sold
    }
    PAYMENT {
        text id PK
        text seat_id FK
        text hold_id
        text result
    }
    JOB {
        text payment_id PK
        int attempts
        int sent_at
    }
```

<!-- Keep completed jobs and set sent_at on success. The primary key prevents duplicate jobs; inserting the job in the same transaction prevents a missing job. -->

---

## What must commit together?

Save the sale, payment result, and job in one SQLite transaction.

```mermaid
classDiagram
    accDescr: Checkout uses Payments to find and record results, Seats to attempt a sale, and Jobs to enqueue delivery. All three share one write transaction.
    class Checkout {
        +settle(payment) str
    }
    class Payments {
        +find(id)
        +save(payment, result)
    }
    class Seats {
        +sell(payment) bool
    }
    class Jobs {
        +enqueue(id)
    }
    Checkout --> Payments
    Checkout --> Seats
    Checkout --> Jobs
```

<!-- Begin with BEGIN IMMEDIATE before the lookup. If any write fails, roll back the sale, the payment result, and the job together. Do not contact a remote service while holding the write lock. -->

---

## Return the first decision on every retry

```python
def settle(tx, payment):
    prior = tx.payments.find(payment.id)
    if prior is not None:
        return prior
    result = "ticket" if tx.seats.sell(payment) else "refund"
    tx.payments.save(payment, result)
    tx.jobs.enqueue(payment.id)
    return result
```

<!-- The caller owns the transaction and commits before replying. The worker reads the saved result by payment ID. A job is a durable instruction, not proof of delivery. -->

---

## Replay the receipts for A12

| Time | Payment | Decision | New jobs |
| :--- | :--- | :--- | ---: |
| 19:02:01 | Mia · `P1` | Refund | 1 |
| 19:02:03 | Mia · `P1` again | Same refund | 0 |
| 19:02:10 | Leo · `P2` | Ticket | 1 |

<!-- Ask what a second copy of P2 would do after the sale. It should return the ticket decision and create zero jobs. -->

---

## Send the result after the commit

A worker reads each saved job. Checkout never waits for the bank.

```mermaid
flowchart LR
    accDescr: SQLite stores one job for each payment. After commit, the worker routes P1 to a refund for Mia and P2 to a ticket for Leo.
    subgraph SQLite
        A(Payment P1) --> J(Job P1)
        B(Payment P2) --> K(Job P2)
    end
    J --> W(Worker)
    K --> W
    W -->|Refund| M(Mia)
    W -->|Ticket| L(Leo)
```

<!-- If checkout stops just after committing, the jobs are still in SQLite. The worker can pick them up without another payment notification. -->

---

## What if the refund reply gets lost?

The refund service remembers `P1` so a retry cannot pay Mia twice.

```mermaid
sequenceDiagram
    accDescr: A worker requests a refund for P1. The refund succeeds but the reply is lost. After a timeout the worker retries with P1, receives the same refund ID, and marks the job sent.
    participant Jobs
    participant Worker
    participant Bank as Refund service
    Jobs->>Worker: Refund P1
    Worker->>Bank: Send P1
    Note over Worker,Bank: Reply lost after refund R7
    Worker->>Bank: Retry P1
    Bank-->>Worker: Same refund R7
    Worker->>Jobs: Mark P1 sent
```

<!-- The service must retain the mapping from payment ID to refund ID for the entire retry window. A unique job in our database alone cannot prevent duplicate effects elsewhere. -->

---

<!-- header: '03 / Peak demand' -->

## Can two workers keep up?

Bars show new jobs. The line marks capacity: 2 × 150 jobs per minute.

```mermaid
xychart-beta
    accDescr: Over eight simulated minutes, incoming jobs are 90, 180, 420, 480, 360, 210, 90, and 60. Arrivals exceed the two workers’ capacity of 300 in minutes 3 through 5.
    x-axis "Minute" [1, 2, 3, 4, 5, 6, 7, 8]
    y-axis "Jobs" 0 --> 600
    bar [90, 180, 420, 480, 360, 210, 90, 60]
    line [300, 300, 300, 300, 300, 300, 300, 300]
```

<!-- These are simulated, show-wide arrivals. Each worker completes 150 jobs per minute. Assume the batch arrives at the start of each minute, with no retries or downtime in this run. -->

---

## Trace the calculation

Minute 4 starts with 120 jobs left over from minute 3.

```mermaid
flowchart LR
    accDescr: At minute 4, 120 waiting jobs plus 480 new jobs make 600. The workers finish 300, leaving 300 for minute 5.
    Q("WAITING<br/><b>120 jobs</b>") --> T("TOTAL<br/><b>600 jobs</b>")
    A("NEW<br/><b>480 jobs</b>") --> T
    T --> D("FINISHED<br/><b>300 jobs</b>")
    T --> B("CARRY OVER<br/><b>300 jobs</b>")
```

---

## Why the queue peaks a minute later

Each minute, add new jobs $A_t$ to the waiting jobs $Q_{t-1}$. Subtract capacity $C$. The queue starts empty and cannot go below zero.

$$
\begin{aligned}
Q_t &= \max(0,\; Q_{t-1} + A_t - C) \\
Q_4 &= \max(0,\; 120 + 480 - 300) = 300 \\
Q_5 &= \max(0,\; 300 + 360 - 300) = 360 \\
Q_6 &= \max(0,\; 360 + 210 - 300) = 270
\end{aligned}
$$

<!-- Arrivals peak in minute 4, but the queue keeps growing for one more minute. The maximum with zero prevents us from banking unused capacity. -->

---

## Replay all eight minutes

```python
def backlog(arrivals, workers):
    waiting = 0
    for count in arrivals:
        waiting = max(0, waiting + count - 150 * workers)
        yield waiting

jobs = [90, 180, 420, 480, 360, 210, 90, 60]
print(max(backlog(jobs, 2)))  # 360 jobs waiting
```

<!-- The full trace is [0, 0, 120, 300, 360, 270, 60, 0]. Try workers=3 and workers=4. Our target is fewer than 100 jobs waiting at the end of every minute. -->

---

## Three workers keep the queue below 100

| Workers | Jobs per minute | Peak queue | Meets target? |
| ---: | ---: | ---: | :---: |
| 2 | 300 | 360 | No |
| **3** | **450** | **30** | **Yes** |
| 4 | 600 | 0 | Yes |

<!-- Three workers are the smallest pool that meets the target for this trace. What extra protection would a fourth worker buy? -->

---

## What if one worker stops at the peak?

Minute 4 starts with an empty queue and **480 new jobs**. Each available worker can finish 150.

* With **three** scheduled, two stay online. **180 jobs** wait.
* With **four** scheduled, three stay online. Only **30 jobs** wait.
* Choose **four** to stay below 100 if one worker stops.

<!-- Assume one worker is offline for minute 4 only. Before the outage, either pool clears minute 3's 420 jobs. Recheck the decision with real delivery times and retries before staffing a live sale. -->
