import { renderMermaidSVG } from 'beautiful-mermaid'

const line = '#324559'
// Scale the 22px reference design to beautiful-mermaid's 13px node text.
const scale = 13 / 22
const diagramStyles = `
  text { font-family: Arial, sans-serif; font-variant-numeric: tabular-nums; }
  .node rect, .actor rect { rx: ${12 * scale}px; ry: ${12 * scale}px; stroke-width: ${1.9 * scale}; }
  .edge, .message line { stroke-width: ${2.3 * scale}; stroke-linejoin: round; stroke-linecap: round; }
  .lifeline { stroke-width: ${2.3 * scale * 0.68}; stroke-dasharray: 4 4; }
  .edge-label rect { stroke: none; }
  .node text, .actor text, .edge-label text, .message text { font-weight: 600; }
  .node text > tspan:first-child:not(:only-child) {
    font-size: 10.8px;
    fill: #435264;
    letter-spacing: 0.4px;
  }
`

function roundedPath(points) {
  const vertices = points.split(' ').map(pair => pair.split(',').map(Number))
  let path = `M${vertices[0]}`
  for (let i = 1; i < vertices.length - 1; i++) {
    const [x, y] = vertices[i]
    const prev = vertices[i - 1]
    const next = vertices[i + 1]
    const distance = ([a, b]) => Math.hypot(a - x, b - y)
    const radius = Math.min(5 * scale, distance(prev) / 2, distance(next) / 2)
    const inset = point => {
      const t = radius / (distance(point) || 1)
      return [x + (point[0] - x) * t, y + (point[1] - y) * t]
    }
    path += ` L${inset(prev)} Q${x},${y} ${inset(next)}`
  }
  return `${path} L${vertices.at(-1)}`
}

function styleDiagram(svg) {
  // An SVG loaded as an image cannot use the slide's CSS or external fonts.
  return svg
    .replace(/^\s*@import url\(.+\);$/gm, '')
    .replace('</style>', `${diagramStyles}</style>`)
    .replace(/<polyline (class="edge"[^>]*?) points="([^"]+)"/g,
      (_, attrs, points) => `<path ${attrs} d="${roundedPath(points)}"`)
    .replace(/<marker id="(arrowhead(?:-start)?|seq-arrow(?:-open)?)"[^>]*>[\s\S]*?<\/marker>/g,
      `<marker id="$1" viewBox="0 0 10 10" markerWidth="7.8" markerHeight="7.8"
        refX="9" refY="5" markerUnits="userSpaceOnUse" orient="auto-start-reverse" overflow="visible">
        <path d="M1 0L9 5L1 10" fill="none" stroke="var(--line)" stroke-width="2.3"
          stroke-linejoin="round" stroke-linecap="round" />
      </marker>`)
}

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
      line,
      accent: line,
      muted: line,
      surface: '#ffffff',
      border: '#778899',
      font: 'Arial',
      padding: 12,
      layerSpacing: 60,
      nodeSpacing: 20,
    })

    const data = Buffer.from(styleDiagram(svg)).toString('base64')
    return `<img class="mermaid" alt="${alt}" src="data:image/svg+xml;base64,${data}">`
  }
}

export default ({ marp }) => marp.use(mermaid)
