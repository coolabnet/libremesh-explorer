import { describe, expect, it } from 'vitest'
import {
  packets,
  rulesFor,
  sources,
  trace,
  type FirewallMode,
  type PacketId,
  type SourceId,
  type Verdict,
} from '../src/firewall'

type Case = [SourceId, PacketId, Verdict['tone']]

const check = (mode: FirewallMode, cases: Case[]) =>
  it.each(cases)('%s + %s → %s', (source, packet, tone) => {
    expect(trace(mode, sources[source], packets[packet]).verdict.tone).toBe(tone)
  })

describe('servidor simples', () => {
  check('basico', [
    ['da-internet', 'srv-site', 'ok'],
    ['da-internet', 'srv-ssh', 'block'],
    ['da-internet', 'srv-banco', 'block'],
    ['da-internet', 'srv-resposta', 'ok'],
    ['da-rede', 'srv-site', 'ok'],
    ['da-rede', 'srv-ssh', 'ok'],
    ['da-rede', 'srv-banco', 'block'],
  ])
})

describe('Pirania', () => {
  check('normal', [
    ['sem-voucher', 'http', 'redirect'],
    ['sem-voucher', 'https', 'block'],
    ['sem-voucher', 'dns', 'redirect'],
    ['sem-voucher', 'dhcp', 'ok'],
    ['sem-voucher', 'portal', 'ok'],
    ['sem-voucher', 'jogo', 'block'],
    ['com-voucher', 'http', 'ok'],
    ['com-voucher', 'https', 'ok'],
    ['com-voucher', 'jogo', 'ok'],
    ['outro-no', 'https', 'ok'],
  ])
})

describe('Pirania com Tranca Redes', () => {
  check('tranca', [
    ['com-voucher', 'https', 'block'],
    ['com-voucher', 'mensageiro', 'ok'],
    ['irrestrito', 'https', 'ok'],
    ['sem-voucher', 'mensageiro', 'block'],
    ['sem-voucher', 'portal', 'ok'],
  ])
})

it('nenhuma regra depois da decisão é avaliada', () => {
  for (const mode of ['basico', 'normal', 'tranca'] as const) {
    for (const source of Object.values(sources)) {
      for (const packet of Object.values(packets)) {
        const { visited, outcomes } = trace(mode, source, packet)
        const last = visited[visited.length - 1]
        expect(outcomes.slice(last + 1).every((o) => o === 'skipped')).toBe(true)
        expect(visited.length).toBeLessThanOrEqual(rulesFor(mode).length)
      }
    }
  }
})
