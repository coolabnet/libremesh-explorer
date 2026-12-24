// Reorganiza um diagrama para telas estreitas: a direção mais comprida vira vertical
// e a distância entre os nós é calculada para os rótulos não se sobreporem.
import type { CloudSpec, NodeSpec } from './lessons/types'

export const NARROW_WIDTH = 360

const LABEL_FONT = 14
const SUB_FONT = 12
const LINE = 15

export interface PlacedNode extends NodeSpec {
  /** rótulos já quebrados em linhas */
  labelLines: string[]
  subLines: string[]
  /** desloca o texto para não sair da tela */
  textDx: number
}

export const textWidth = (text: string, font: number) => text.length * font * 0.6

export function wrap(text: string, max: number): string[] {
  const lines: string[] = []
  for (const word of text.split(' ')) {
    const last = lines.length - 1
    if (last >= 0 && `${lines[last]} ${word}`.length <= max) lines[last] += ` ${word}`
    else lines.push(word)
  }
  return lines
}

/** desloca um texto centrado em x para que caiba entre as margens */
export function clampText(x: number, width: number, total = NARROW_WIDTH): number {
  const half = Math.min(width / 2 + 4, total / 2)
  return Math.max(half, Math.min(total - half, x)) - x
}

const nodeTextWidth = (n: PlacedNode) =>
  Math.max(
    n.kind === 'router' ? 184 : 52,
    ...n.labelLines.map((l) => textWidth(l, LABEL_FONT)),
    ...n.subLines.map((l) => textWidth(l, SUB_FONT)),
  )

/** caixa ocupada pelo nó com seus textos */
export function nodeBox(n: PlacedNode) {
  const half = nodeTextWidth(n) / 2
  const router = n.kind === 'router'
  const top = router ? 88 : 26
  const bottom = (router ? 68 : 44) + (n.labelLines.length - 1 + n.subLines.length) * LINE
  return {
    left: Math.min(n.x - 26, n.x + n.textDx - half),
    right: Math.max(n.x + 26, n.x + n.textDx + half),
    top: n.y - top,
    bottom: n.y + bottom,
  }
}

const overlapX = (a: PlacedNode, b: PlacedNode) => {
  const p = nodeBox(a)
  const q = nodeBox(b)
  return p.left < q.right + 6 && q.left < p.right + 6
}

export function narrowLayout(specs: NodeSpec[], clouds: CloudSpec[] = []): { nodes: PlacedNode[]; height: number } {
  const span = (v: number[]) => Math.max(...v) - Math.min(...v)
  const transpose = span(specs.map((n) => n.x)) >= span(specs.map((n) => n.y))
  const main = (n: NodeSpec) => (transpose ? n.x : n.y)
  const cross = (n: NodeSpec) => (transpose ? n.y : n.x)

  const crosses = specs.map(cross)
  const middle = (Math.max(...crosses) + Math.min(...crosses)) / 2
  const scale = Math.min(1.5, 220 / Math.max(1, span(crosses)))

  const nodes: PlacedNode[] = specs.map((n) => {
    const placed: PlacedNode = {
      ...n,
      x: NARROW_WIDTH / 2 + (cross(n) - middle) * scale,
      y: 0,
      labelLines: wrap(n.label, 16),
      subLines: n.sub ? wrap(n.sub, 18) : [],
      textDx: 0,
    }
    // o roteador é largo: puxa o desenho inteiro para dentro da tela
    if (n.kind === 'router') placed.x += clampText(placed.x, 204)
    placed.textDx = clampText(placed.x, nodeTextWidth(placed))
    return placed
  })

  // nós alinhados no desenho original continuam na mesma faixa
  const order = specs.map((_, i) => i).sort((a, b) => main(specs[a]) - main(specs[b]) || cross(specs[a]) - cross(specs[b]))
  const bands: number[][] = []
  for (const i of order) {
    const band = bands[bands.length - 1]
    if (band && main(specs[i]) - main(specs[band[0]]) < 30) band.push(i)
    else bands.push([i])
  }

  const cloudOf = (i: number) => clouds.filter((c) => c.nodeIds.includes(specs[i].id)).map((c) => c.id).join()
  const done: number[] = []
  let previous = 0
  bands.forEach((band, b) => {
    let y = clouds.length ? 82 : 46
    if (b > 0) y = previous + (main(specs[band[0]]) - main(specs[bands[b - 1][0]])) * 0.3
    for (const i of band) {
      const top = nodes[i].y - nodeBox(nodes[i]).top
      if (b === 0) y = Math.max(y, top + (clouds.length ? 50 : 14))
      for (const j of done) {
        // espaço para o enlace aparecer entre os dois nós, e para a borda da nuvem
        const gap = cloudOf(i) !== cloudOf(j) ? 62 : overlapX(nodes[i], nodes[j]) ? 48 : -40
        y = Math.max(y, nodeBox(nodes[j]).bottom + gap + top)
      }
    }
    band.forEach((i, k) => {
      nodes[i].y = y
      const neighbor = k > 0 ? nodes[band[k - 1]] : null
      if (neighbor && overlapX(nodes[i], neighbor)) {
        // rótulos largos demais para ficarem lado a lado: desce um degrau
        nodes[i].y = neighbor.y > y ? y : nodeBox(neighbor).bottom + 32
      }
    })
    done.push(...band)
    previous = y
  })

  const height = Math.max(...nodes.map((n) => nodeBox(n).bottom)) + (clouds.length ? 26 : 18)
  return { nodes, height }
}
