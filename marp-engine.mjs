import mermaid from './marp-mermaid.mjs'

function fitSlides() {
  const minSize = 24

  function fit(slide) {
    let size = parseFloat(getComputedStyle(slide).fontSize)
    while (size > minSize && slide.scrollHeight > slide.clientHeight) {
      size = Math.max(minSize, size - 1)
      slide.style.fontSize = `${size}px`

      // Marp recalculates scaled code and math blocks on the next layout.
      if (slide.querySelector('[data-auto-scaling]')) break
    }
  }

  // Slide dimensions are fixed, but their contents can resize after fonts or images load.
  const observer = new ResizeObserver(entries => {
    const slides = new Set(entries.map(({ target }) => target.parentElement))
    requestAnimationFrame(() => slides.forEach(fit))
  })

  for (const slide of document.querySelectorAll('section[data-theme="minimalist"]')) {
    if (!slide.querySelector('[data-auto-scaling]')) fit(slide)
    for (const child of slide.children) observer.observe(child)
  }
}

function autoFit({ core, marpit, renderer }) {
  core.ruler.push('fit_slides', state => {
    if (!state.inlineMode && marpit.lastGlobalDirectives.theme === 'minimalist') {
      state.tokens.push(new state.Token('fit_slides', 'script', 0))
    }
  })
  renderer.rules.fit_slides = () => `<script>(${fitSlides})()</script>`
}

export default ({ marp }) => marp.use(mermaid).use(autoFit)
