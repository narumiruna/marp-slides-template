import include from './marp-include.mjs'
import mermaid from './marp-mermaid.mjs'

function setupSlides() {
  const minSize = 24

  function addCopyButton(code) {
    // Keep the button outside Marp's auto-scaled content.
    const pre = code.parentElement
    const block = document.createElement('div')
    block.className = 'code-block'
    const button = document.createElement('button')
    button.type = 'button'
    button.setAttribute('aria-live', 'polite')

    function setIcon(label, shapes) {
      button.setAttribute('aria-label', label)
      button.innerHTML = `<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"
        stroke-linejoin="round">${shapes}</svg>`
    }

    function showCopy() {
      setIcon('Copy code', `
        <rect x="8" y="8" width="13" height="13" rx="2" />
        <path d="M15 5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2" />`)
    }

    showCopy()
    pre.replaceWith(block)
    block.append(pre, button)

    let reset
    button.addEventListener('click', async event => {
      event.stopPropagation()
      // Marp ignores navigation keys while a button has focus.
      if (event.detail) button.blur()
      try {
        await navigator.clipboard.writeText(code.textContent.replace(/\n$/, ''))
        setIcon('Code copied', '<path d="m5 12 4 4L19 6" />')
      } catch {
        window.getSelection().selectAllChildren(code)
        setIcon('Code selected. Copy manually.', `
          <rect x="2" y="5" width="20" height="14" rx="2" />
          <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M8 15h8" />`)
      }
      clearTimeout(reset)
      reset = setTimeout(showCopy, 2000)
    })
  }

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
    if (document.body.hasAttribute('data-bespoke-view')) {
      slide.querySelectorAll('pre > code, marp-pre > code').forEach(addCopyButton)
    }
    if (!slide.querySelector('[data-auto-scaling]')) fit(slide)
    for (const child of slide.children) observer.observe(child)
  }
}

function slideScript({ core, marpit, renderer }) {
  core.ruler.push('setup_slides', state => {
    if (!state.inlineMode && marpit.lastGlobalDirectives.theme === 'minimalist') {
      state.tokens.push(new state.Token('setup_slides', 'script', 0))
    }
  })
  renderer.rules.setup_slides = () =>
    `<script>document.addEventListener('DOMContentLoaded', ${setupSlides})</script>`
}

export default ({ marp }) => marp.use(include).use(mermaid).use(slideScript)
