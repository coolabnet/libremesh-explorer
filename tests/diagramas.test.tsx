import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import ConnectionScene from '../src/components/ConnectionScene'
import FirewallSimulator from '../src/components/FirewallSimulator'
import NetworkDiagram from '../src/components/NetworkDiagram'
import RadioScene from '../src/components/RadioScene'
import { tracks } from '../src/courses'
import { NARROW_WIDTH, narrowLayout, nodeBox, wrap } from '../src/diagram-layout'

const steps = tracks.flatMap((t) =>
  t.lessons.flatMap((l) => l.steps.map((s, i) => [`${l.id}/${i + 1}`, s] as const)),
)

describe('todo passo desenha sem erro', () => {
  it.each(steps)('%s', (_, s) => {
    for (const narrow of [false, true]) {
      const html = renderToString(
        <>
          {s.diagram && <NetworkDiagram diagram={s.diagram} playing={false} narrow={narrow} />}
          {s.radio && <RadioScene scene={s.radio} playing={false} narrow={narrow} />}
          {s.connection && <ConnectionScene scene={s.connection} playing={false} narrow={narrow} />}
          {s.firewall && <FirewallSimulator spec={s.firewall} playing={false} />}
        </>,
      )
      expect(html).not.toBe('')
      expect(html).not.toMatch(/NaN|undefined|Infinity/)
    }
  })
})

// larguras de texto são estimadas; a posição exata depende da fonte do aparelho
describe('no celular, os nós cabem na tela e não se sobrepõem', () => {
  const diagrams = steps.flatMap(([name, s]) => (s.diagram ? [[name, s.diagram] as const] : []))

  it.each(diagrams)('%s', (_, diagram) => {
    const { nodes, height } = narrowLayout(diagram.nodes, diagram.clouds)
    const boxes = nodes.map((n) => ({ id: n.id, ...nodeBox(n) }))
    boxes.forEach((a, i) => {
      expect(a.left, a.id).toBeGreaterThanOrEqual(0)
      expect(a.right, a.id).toBeLessThanOrEqual(NARROW_WIDTH)
      expect(a.top, a.id).toBeGreaterThanOrEqual(0)
      expect(a.bottom, a.id).toBeLessThanOrEqual(height)
      for (const b of boxes.slice(i + 1)) {
        const overlap = a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom
        expect(overlap, `${a.id} × ${b.id}`).toBe(false)
      }
    })
  })
})

it('wrap quebra entre palavras e não perde texto', () => {
  expect(wrap('saída da rede mesh', 10)).toEqual(['saída da', 'rede mesh'])
  expect(wrap('palavramuitolonga', 5)).toEqual(['palavramuitolonga'])
})
