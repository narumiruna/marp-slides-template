import { lstatSync, readFileSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

// Marp CLI does not pass the input file path to Markdown plugins.
const slidesDir = fileURLToPath(new URL('./slides', import.meta.url))

function readBody(file) {
  if (dirname(file) !== slidesDir || !file.endsWith('.md') || !lstatSync(file).isFile()) {
    throw new Error(`Marp include expects a Markdown file in slides/: ${file}`)
  }

  return readFileSync(file, 'utf8')
    .replace(/^\uFEFF/, '')
    .replace(/\r\n?/g, '\n')
    .replace(/^---[ \t]*\n(?:.*\n)*?---[ \t]*(?:\n|$)/, '')
}

export default function include(md) {
  // Expand block comments before Marp splits slides, leaving code and inline examples alone.
  md.core.ruler.after('block', 'marp_include', state => {
    function expand(tokens, stack) {
      return tokens.flatMap(token => {
        if (token.type !== 'marpit_comment' || token.level !== 0) return token
        const match = /^<!--[ \t]*include:[ \t]*([^<>\n]*?)[ \t]*-->$/.exec(token.markup.trim())
        if (!match) return token

        const file = resolve(slidesDir, match[1])
        if (stack.includes(file)) {
          const chain = [...stack, file].map(path => basename(path)).join(' -> ')
          throw new Error(`Circular Marp include: ${chain}`)
        }

        const included = []
        md.block.parse(readBody(file), md, state.env, included)
        return expand(included, [...stack, file])
      })
    }

    state.tokens = expand(state.tokens, [])
  })
}
