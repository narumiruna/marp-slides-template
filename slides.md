---
marp: true
theme: gaia
paginate: true
math: katex
---

<!-- _class: lead -->
<!-- _paginate: false -->

# Marp Slides Template

Markdown, code, and equations in one deck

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

## Customize your slides

- [Markdown syntax](https://marpit.marp.app/markdown) for lists, code, and notes
- [Directives](https://marpit.marp.app/directives) for themes and page numbers
- [Image syntax](https://marpit.marp.app/image-syntax) for sizing and backgrounds
