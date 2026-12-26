import { renderMermaidSVG } from 'beautiful-mermaid'

function mermaid({ renderer, utils }) {
  const fence = renderer.rules.fence

  renderer.rules.fence = (tokens, index, ...args) => {
    const { info, content } = tokens[index]
    if (info.trim() !== 'mermaid') return fence(tokens, index, ...args)

    const description = /^[ \t]*accDescr:[ \t]*(.+)$/m
    const alt = utils.escapeHtml(content.match(description)?.[1] ?? 'Mermaid diagram')
    const svg = renderMermaidSVG(content.replace(description, ''), {
      bg: '#ffffff',
      fg: '#1b222d',
      line: '#596576',
      accent: '#283442',
      muted: '#596576',
      surface: '#f6f8fb',
      border: '#718096',
      font: 'Arial',
      padding: 12,
      layerSpacing: 60,
      nodeSpacing: 20,
    })

    // SVG images cannot load the renderer's external font stylesheets.
    const data = Buffer.from(svg.replace(/^\s*@import url\(.+\);$/gm, '')).toString('base64')
    return `<img class="mermaid" alt="${alt}" src="data:image/svg+xml;base64,${data}">`
  }
}

export default ({ marp }) => marp.use(mermaid)
