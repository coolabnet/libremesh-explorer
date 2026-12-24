import { renderToString } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { devices, LEVELS } from '../src/install/devices'
import { checkKey, isGuideDone, lastOpenStage } from '../src/install/progress'
import { searchDevices } from '../src/install/search'
import type { Block } from '../src/install/types'
import { tracks } from '../src/courses'

// progress.ts escuta o navegador ao carregar
vi.stubGlobal('window', { addEventListener: () => {} })
const { InstallGuide, InstallHome } = await import('../src/components/Install')
const { default: Home } = await import('../src/components/Home')

const guides = devices.flatMap((d) => (d.guide ? [{ device: d, guide: d.guide }] : []))
const texts = (b: Block): string[] => {
  switch (b.kind) {
    case 'text':
    case 'warn':
      return [b.text]
    case 'steps':
    case 'list':
      return b.items
    case 'facts':
      return b.rows.flat()
    case 'code':
      return b.lines
    case 'simulator':
      return []
  }
}

describe.each(guides)('passo a passo: $device.id', ({ device, guide }) => {
  const all = [...guide.stages, ...guide.troubles].flatMap((s) => s.blocks.flatMap(texts))
  const keys = guide.stages.flatMap((s) => s.checks.map((c) => checkKey(s, c.id)))

  it('não repete ids', () => {
    expect(new Set(keys).size).toBe(keys.length)
    expect(new Set(guide.stages.map((s) => s.id)).size).toBe(guide.stages.length)
  })

  it('exige conferir algo em toda etapa', () => {
    for (const s of guide.stages) expect(s.checks.length, s.id).toBeGreaterThan(0)
  })

  it('só abre a etapa seguinte com todos os itens marcados', () => {
    expect(lastOpenStage(guide, [])).toBe(0)
    let marked: string[] = []
    guide.stages.forEach((s, i) => {
      for (const c of s.checks) {
        expect(lastOpenStage(guide, marked)).toBe(i)
        marked = [...marked, checkKey(s, c.id)]
      }
    })
    expect(isGuideDone(guide, marked)).toBe(true)
    // desmarcar a primeira conferência fecha tudo o que vem depois
    expect(lastOpenStage(guide, marked.slice(1))).toBe(0)
  })

  it('cita só os arquivos deste aparelho', () => {
    if (device.id === 'ax3000t') return
    const slug = device.id === 'wdr3500' ? 'tl-wdr3500-v1' : device.id
    const names = all.flatMap((t) => t.match(/[\w-]+-squashfs-[\w-]+\.bin/g) ?? [])
    expect(names.length).toBeGreaterThan(0)
    for (const n of names) expect(n.startsWith(`${slug}-squashfs-`), n).toBe(true)
    const links = all.flatMap((t) => t.match(/firmware-selector[^)]+/g) ?? [])
    expect(links).toHaveLength(2)
    for (const l of links) expect(l.endsWith(`id=tplink_${slug}`), l).toBe(true)
  })

  it('separa os dois tipos de instalação do AX3000T', () => {
    if (device.id !== 'ax3000t') return
    const rows = guide.stages.flatMap((s) => s.blocks).flatMap((b) => (b.kind === 'facts' ? b.rows : []))
    const row = (label: string) => rows.find(([l]) => l === label)?.[1] ?? ''
    expect(row('Sem “U-Boot layout”')).toMatch(/id=xiaomi_mi-router-ax3000t\).*sysupgrade\.bin/)
    expect(row('Com “U-Boot layout”')).toMatch(/id=xiaomi_mi-router-ax3000t-ubootmod\).*sysupgrade\.itb/)
  })

  it('aceita as duas regiões do Archer C7 v2', () => {
    if (device.id !== 'archer-c7-v2') return
    const check = guide.stages.flatMap((s) => s.checks).find((c) => c.id === 'factory')
    expect(check?.text).toMatch(/factory-us\.bin.*factory-eu\.bin/)
  })

  it('descreve a recuperação própria do Archer C6 v3', () => {
    if (device.id !== 'archer-c6-v3') return
    const page = JSON.stringify(guide.troubles)
    expect(page).toContain('página de recuperação')
    expect(page).not.toMatch(/TFTP|_tp_recovery/)
  })

  it('só aponta para lições que existem', () => {
    const lessons = tracks.flatMap((t) => t.lessons.map((l) => l.id))
    const cited = all.flatMap((t) => [...t.matchAll(/\(#\/licao\/([^)/]+)/g)].map((m) => m[1]))
    for (const id of cited) expect(lessons).toContain(id)
  })

  it('desenha todas as telas, sem marcação sobrando', () => {
    const pages = [undefined, '1', '99', 'abc', 'ajuda']
    for (const page of pages) {
      const html = renderToString(<InstallGuide device={device} guide={guide} page={page} />)
      expect(html).toContain(device.name)
      expect(html).not.toMatch(/\*\*|`|\]\(|undefined|NaN/)
    }
  })

  it('não deixa abrir pelo endereço uma etapa fechada', () => {
    const html = renderToString(<InstallGuide device={device} guide={guide} page="4" />)
    const screen = html.slice(0, html.indexOf('print-only'))
    expect(screen).toContain(guide.stages[0].goal)
    expect(screen).not.toContain(guide.stages[3].goal)
  })
})

it.each([
  ['', devices.length],
  ['Archer C7', 2],
  ['archer c7 Ver: 5.20', 1],
  ['TP-Link Archer C7 v2.0', 1],
  ['c7 v4', 0],
  ['Archer C6 v3.20', 1],
  ['archer c6 v4', 0],
  ['Archer C6U', 0],
  ['Archer C50 v5', 0],
  ['RD23', 1],
  ['rd03v2', 0],
  ['tl-wdr3500', 1],
])('a busca por "%s" acha %i', (query, count) => {
  expect(searchDevices(devices, query)).toHaveLength(count)
})

it('explica os três níveis e o motivo de cada aparelho', () => {
  const html = renderToString(<InstallHome />)
  for (const l of LEVELS) expect(html).toContain(l.what)
  for (const d of devices) expect(html).toContain(d.why)
  expect(new Set(devices.map((d) => d.difficulty)).size).toBe(LEVELS.length)
})

it('a página inicial destaca a instalação e os modelos com passo a passo', () => {
  const html = renderToString(<Home track={tracks[0]} />)
  expect(html).toContain('Instale o LibreMesh no seu roteador')
  expect(html.match(/href="#\/instalar"/g)).toHaveLength(2)
  for (const { device } of guides) expect(html).toContain(device.name)
})

it('a lista de aparelhos avisa quais ainda não têm passo a passo', () => {
  const html = renderToString(<InstallHome />)
  for (const d of devices) expect(html).toContain(d.name)
  expect(html.match(/O que já sabemos/g)).toHaveLength(devices.length - guides.length)
})
