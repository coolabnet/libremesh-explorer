import { describe, expect, it } from 'vitest'
import { tracks } from '../src/courses'
import { glossary } from '../src/glossary'
import { annotate } from '../src/glossary-match'

const lessons = tracks.flatMap((t) => t.lessons)
const marked = (text: string, lesson = 'fund-rede') =>
  annotate([text], lesson)[0].flatMap((s) => (typeof s === 'string' ? [] : [`${s.text} → ${s.term.term}`]))

describe('termos do glossário nas lições', () => {
  it('não alteram o texto', () => {
    for (const l of lessons)
      for (const s of l.steps) {
        const text = [...s.basic, ...(s.advanced ?? []).flatMap((b) => b.paragraphs)]
        const joined = annotate(text, l.id).map((p) => p.map((x) => (typeof x === 'string' ? x : x.text)).join(''))
        expect(joined, `${l.id}/${s.id}`).toEqual(text)
      }
  })

  it('preferem a forma mais longa', () => {
    expect(marked('o ponto de acesso e o TCP/IP')).toEqual([
      'ponto de acesso → Ponto de acesso (AP)',
      'TCP/IP → TCP/IP',
    ])
  })

  it('ignoram pedaços de palavras, nomes técnicos e caminhos', () => {
    expect(marked('Lanche, wlan0-ap, /etc/config/pirania, lime-<MAC>, ip addr')).toEqual([])
  })

  it('aceitam pontuação em volta', () => {
    expect(marked('Use o “roteador”. Peça (DHCP).')).toEqual(['roteador → Roteador', 'DHCP → DHCP'])
  })

  it('são marcados uma vez por passo', () => {
    expect(marked('um pacote, dois pacotes')).toHaveLength(1)
  })

  it('não são marcados onde a palavra tem outro sentido', () => {
    expect(marked('um pacote lime-system', 'autoconfiguracao')).toEqual([])
  })

  it('só citam lições que existem', () => {
    const ids = new Set(lessons.map((l) => l.id))
    for (const t of glossary.flatMap((g) => g.terms)) for (const id of t.notIn ?? []) expect(ids, t.term).toContain(id)
  })
})
