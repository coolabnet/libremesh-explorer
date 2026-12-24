// Encontra os termos do glossário no texto das lições.
import { glossary, type GlossaryTerm } from './glossary'

export type Segment = string | { text: string; term: GlossaryTerm }

interface Form {
  text: string
  term: GlossaryTerm
}

const forms: Form[] = glossary
  .flatMap((g) => g.terms)
  .flatMap((term) => (term.match ?? [term.term]).map((text) => ({ text, term })))
  // a forma mais longa primeiro: "ponto de acesso" antes de "AP", "TCP/IP" antes de "IP"
  .sort((a, b) => b.text.length - a.text.length)

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// sem lookbehind, que derruba o site em iPhones antigos (iOS < 16.4): o caractere anterior vai no grupo 1.
// não marca pedaços de palavras, nomes técnicos (wlan0-ap) nem caminhos (/etc/config/pirania)
const pattern = new RegExp(
  `(^|[^\\p{L}\\p{N}_/.<-])(${forms.map((f) => escape(f.text)).join('|')})(?![\\p{L}\\p{N}_/-]|\\.[\\p{L}\\p{N}])`,
  'giu',
)

// siglas só valem em maiúsculas
const isAcronym = (s: string) => /^[A-Z0-9]+s?$/.test(s)

function lookup(found: string): GlossaryTerm | undefined {
  return forms.find((f) => (isAcronym(f.text) ? f.text === found : f.text.toLowerCase() === found.toLowerCase()))?.term
}

/** Divide os parágrafos em trechos; cada termo é marcado só na primeira vez em que aparece. */
export function annotate(paragraphs: string[], lessonId: string): Segment[][] {
  const seen = new Set<GlossaryTerm>()
  return paragraphs.map((text) => {
    const segments: Segment[] = []
    let from = 0
    for (const m of text.matchAll(pattern)) {
      const term = lookup(m[2])
      if (!term || seen.has(term) || term.notIn?.includes(lessonId)) continue
      seen.add(term)
      const start = m.index + m[1].length
      if (start > from) segments.push(text.slice(from, start))
      segments.push({ text: m[2], term })
      from = start + m[2].length
    }
    if (from < text.length) segments.push(text.slice(from))
    return segments
  })
}
