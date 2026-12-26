---
marp: true
theme: minimalist
paginate: true
math: katex
---

<!-- _class: lead -->
<!-- _paginate: false -->

# Marp Slides Template

Markdown, code, equations, and Mermaid diagrams

---

## Write slides in Markdown

- Edit `slides.md` to change this presentation.
- Put `---` on a line by itself between slides.
- Run `bun run build` to update `build/index.html`.

<!-- Leave a blank line on both sides of the slide separator. -->

---

## Reveal a list one item at a time

How do we find the mean of **4, 8, and 9**?

* Add the three values: **21**.
* Count the values: **3**.
* Divide the sum by the count: **7**.

<!-- Use an asterisk instead of a hyphen for each item to reveal it on advance. -->

---

## Show the calculation in code

```python
def mean(values):
    return sum(values) / len(values)


print(mean([4, 8, 9]))  # 7.0
```

---

## Typeset the same calculation

For $n$ values, the arithmetic mean is

$$
\bar{x} = \frac{1}{n} \sum_{i=1}^{n} x_i
        = \frac{4 + 8 + 9}{3} = 7.
$$

---

## Trace the calculation

Divide the total by the number of values to get the mean.

```mermaid
flowchart LR
    accDescr: The values 4, 8, and 9 sum to 21. Dividing 21 by the count of 3 gives a mean of 7.
    V("START<br/><b>4, 8, 9</b>") --> S("TOTAL<br/><b>21</b>")
    V --> C("COUNT<br/><b>3</b>")
    S --> M("MEAN<br/><b>21÷3 = 7</b>")
    C --> M
```

---

## Follow the function call

The program passes the list to `mean` and gets `7.0` back.

```mermaid
sequenceDiagram
    accDescr: The user enters 4, 8, and 9. The program calls mean, gets 7.0 back, and displays it.
    participant User
    participant Program
    participant Mean as mean
    User->>Program: Enter 4, 8, 9
    Program->>Mean: mean([4, 8, 9])
    Mean-->>Program: 7.0
    Program-->>User: Display 7.0
```

---

## Check for an empty list

Wait for the first value before calling `mean` to avoid dividing by zero.

```mermaid
stateDiagram-v2
    accDescr: Adding the first value makes the list ready. Removing the last value makes it empty again.
    direction LR
    Ready --> Empty: Remove the last value
    Empty --> Ready: Add the first value
    [*] --> Empty
```

---

## Customize your slides

- [Markdown syntax](https://marpit.marp.app/markdown) for lists, code, and notes
- [Directives](https://marpit.marp.app/directives) for themes and page numbers
- [Image syntax](https://marpit.marp.app/image-syntax) for sizing and backgrounds
