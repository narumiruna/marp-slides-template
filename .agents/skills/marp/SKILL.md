---
name: marp
description: Create or edit Marp Markdown slides, adjust themes and slide directives, or build and verify HTML presentations with Bun and Marp CLI. Use for this repository's slide decks, including requests to turn notes into slides or export a deck to HTML. Skip ordinary Markdown documentation and GitHub Actions maintenance.
---

# Marp slides

## Select the source

- Work from the repository root.
- Edit the root `slides.md` for the main presentation.
  Both the local build and GitHub Pages use this file, not `README.md` or the skill template.
- Use [the slide template](assets/slides.md) only when starting a new deck.
  Do not overwrite the main deck unless the user asks to replace it.
  Replace every `{{ ... }}` placeholder, fill in or remove the optional `[ ... ]` fields and speaker notes, and repeat the content slide as needed.
- For an existing deck, preserve its front matter and slide order unless the request requires a change.
- For an export-only request, build from the existing Markdown without editing it.
- For advice or review only, explain the steps or findings without changing files.

## Write the slides

Put deck-wide settings such as `theme`, `header`, `footer`, and `paginate` in the opening YAML block.
Separate slides with `---` on its own line, with a blank line on each side.
Prefix a local directive with `_` to apply it to the current slide only.

- Use `-` for a static list and `*` to reveal bullets one at a time in an interactive HTML presentation.
- Use fenced `mermaid` blocks for diagrams.
  Add a one-line `accDescr:` after the diagram type for the image's alternative text.
- Use ordinary HTML comments for speaker notes, not for private information.
- Use `![Alt text](path)` for images and `![bg](path)` for a background.
  Check image paths relative to the exported HTML because the local build does not copy assets.

For other formatting options, check the [Marpit directives](https://marpit.marp.app/directives).

## Build and verify HTML

Use the project's Marp CLI, not a global installation or a new renderer.
The `marp.themeSet` setting in `package.json` loads `minimalist.css` for decks with `theme: minimalist`.
Run `bun install --frozen-lockfile` if dependencies are missing.

- Run `bun run build` to convert `slides.md` to `build/index.html`.
- For a separate deck, use `bun run marp talk.md -o build/talk.html` with the requested paths.
- For a local custom theme, copy [the CSS starter](assets/custom.css) to `custom.css` and set `theme: custom` in the deck.
  The name must match the `@theme` comment in the stylesheet.
  Run `bun run marp slides.md -o build/index.html --theme-set custom.css`.
  The default build and GitHub Pages do not load this stylesheet automatically.

Check that the command succeeded and the output contains the expected slide headings and slide count.
For layout changes, inspect the rendered slides for overflow, clipped text, and missing images when a preview is available.
Report the output paths and any checks you could not complete.
Do not edit generated HTML or publish it as part of a local build.

## Use the Marpit API only for custom rendering

If the request requires JavaScript integration, consult the [Marpit API](https://marpit-api.marp.app/) for renderer options, custom containers, inline SVG, and plugins.
Register CSS with `marpit.themeSet.add(css)` before calling `marpit.render(markdown)`.
Use the returned `html`, `css`, and `comments` for slide markup, styles, and speaker notes.
Pass `{ htmlAsArray: true }` as the second argument to `render` when the caller needs separate HTML for each slide.
