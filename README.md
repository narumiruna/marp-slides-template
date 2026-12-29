# Marp Slides Template

Write your presentation in [`slides.md`](slides.md) and build it as an HTML slide deck with [Marp CLI](https://github.com/marp-team/marp-cli) and [Bun](https://bun.sh/).

## Quick start

Install [Bun](https://bun.sh/docs/installation) and [Node.js](https://nodejs.org/) 18 or later.
From the repository root, run:

```sh
bun install
bun run build
```

Open `build/index.html` in your browser.
Use the arrow keys to move through the slides.

In the interactive `minimalist` deck, select the two overlapping squares in the top-right corner of a code block to copy its contents.
A check mark confirms the copy. If a keyboard icon appears instead, press Ctrl+C or ⌘C to copy the selected code.

## Edit the presentation

Replace the examples in [`slides.md`](slides.md) with your content.
Separate slides with `---` on its own line, with a blank line on each side.
Set the theme and page numbers in the YAML block at the top of the file.

The example deck and the [slide template](.agents/skills/marp/assets/slides.md) both use `theme: minimalist`.
Edit [`minimalist.css`](minimalist.css) to change their shared styles. The `pre` rules set the code block colors without changing inline code.
Marp CLI loads the theme through [`package.json`](package.json).

- Run `bun run server` to preview [slides.md](http://127.0.0.1:8080/slides.md) in your browser. Marp serves the repository root, so use it only on a trusted network.
- Run `bun run watch` to rebuild `build/index.html` each time you save `slides.md`.

For more formatting options, see the [Marpit directives](https://marpit.marp.app/directives).

### Include other slides

To split a deck into files, create a `slides/` directory at the repository root and save a chapter as `slides/basics.md`.
In `slides.md`, put the include comment on its own line. Use `---` between slides as usual.

```md
# Introduction

---

<!-- include: ./basics.md -->
```

The [include plugin](marp-include.mjs) reads only regular `.md` files directly under `slides/`.
It resolves every include from that directory, even in nested includes, and skips each chapter's YAML front matter.
After editing a chapter, run `bun run build` again or save `slides.md` in watch mode.

### Automatic text sizing

The [Marp engine](marp-engine.mjs) checks each `minimalist` slide separately.
If the content is too tall, it reduces the base font size from 34px to as little as 24px.
Headings and spacing scale with the text. Headers, footers, and page numbers keep their original size.
If a slide still overflows at 24px, split it into two slides with `---`.

### Mermaid diagrams

Use a fenced `mermaid` block, as in the [flowchart example](slides.md#trace-the-calculation).
Add a one-line `accDescr:` after the diagram type for the image's alternative text.

The [Marp plugin](marp-mermaid.mjs) uses [beautiful-mermaid](https://www.npmjs.com/package/beautiful-mermaid) to render diagrams as SVG images at build time.
Edit the diagram colors, borders, and arrows in the plugin. It embeds the styles in each SVG so the diagrams work offline in HTML, PDF, and PowerPoint.

## Publish with GitHub Pages

The [GitHub Actions workflow](.github/workflows/marp-to-pages.yml) builds `slides.md` on pushes to `main` and publishes the following files to the `gh-pages` branch:

- `index.html` — interactive slides
- `slides.pdf` — PDF
- `slides.pptx` — PowerPoint

In **Settings → Pages**, select **Deploy from a branch**, then choose `gh-pages` and `/ (root)`.

## License

[MIT](LICENSE)
