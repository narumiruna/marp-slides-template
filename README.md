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

## Edit the presentation

Replace the examples in [`slides.md`](slides.md) with your content.
Separate slides with `---` on its own line, with a blank line on each side.
Set the theme and page numbers in the YAML block at the top of the file.

To rebuild the HTML each time you save, run:

```sh
bun run marp slides.md -o build/index.html --watch
```

For more formatting options, see the [Marpit directives](https://marpit.marp.app/directives).

## Publish with GitHub Pages

The [GitHub Actions workflow](.github/workflows/marp-to-pages.yml) builds `slides.md` on pushes to `main` and publishes the following files to the `gh-pages` branch:

- `index.html` — interactive slides
- `slides.pdf` — PDF
- `slides.pptx` — PowerPoint

In **Settings → Pages**, select **Deploy from a branch**, then choose `gh-pages` and `/ (root)`.

## License

[MIT](LICENSE)
