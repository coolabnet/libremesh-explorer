import { describe, expect, it } from 'vitest'
import { getAssessment } from '../src/challenges'
import { drawExam, examSize, passMark, tracks } from '../src/courses'
import { execute } from '../src/terminal-commands'

const lessons = tracks.flatMap((t) => t.lessons)

// uma resposta certa para cada desafio de terminal
const SOLUTIONS: Record<string, string> = {
  'cliente-ate-a-internet/rotas': 'ip route',
  'autoconfiguracao/perfil': 'cat /etc/config/lime-community',
  'autoconfiguracao/regenerar': 'lime-config',
  'interfaces-de-rede/listar': 'ip link',
  'interfaces-de-rede/vizinhos': 'batctl n',
  'pirania/criar': 'voucher add maria',
  'pirania/ativar': 'voucher activate ZRJUXN 00:11:22:33:44:55',
  'pirania/auth-macs': 'nft list set inet pirania pirania-auth-macs',
  'fund-ip/ver-ip': 'ip addr',
  'fund-ip/ver-rota': 'ip route',
  'fund-subredes/mascara': 'ip addr',
  'fund-dns/nslookup': 'nslookup libremesh.org',
  'fund-ipv6/inet6': 'ip -6 addr',
}

describe('lições', () => {
  it('não repetem id', () => {
    const ids = lessons.map((l) => l.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('aparecem na ordem do número mostrado no cartão', () => {
    for (const track of tracks) {
      const orders = track.lessons.map((l) => l.order)
      expect(orders).toEqual([...orders].sort((a, b) => a - b))
      expect(new Set(orders).size).toBe(orders.length)
    }
  })

  it.each(lessons.map((l) => [l.id, l] as const))('%s: cada passo tem id único e um só desenho', (_, lesson) => {
    expect(new Set(lesson.steps.map((s) => s.id)).size).toBe(lesson.steps.length)
    for (const s of lesson.steps) {
      const visuals = [s.diagram, s.radio, s.connection, s.firewall].filter(Boolean)
      expect(visuals, s.id).toHaveLength(1)
    }
  })

  it.each(lessons.map((l) => [l.id, l] as const))('%s: enlaces, pacotes e nuvens usam nós que existem', (_, lesson) => {
    for (const { id, diagram } of lesson.steps) {
      if (!diagram) continue
      const nodes = diagram.nodes.map((n) => n.id)
      const used = [
        ...diagram.links.flatMap((l) => [l.from, l.to]),
        ...diagram.packets.flatMap((p) => p.route),
        ...(diagram.clouds ?? []).flatMap((c) => c.nodeIds),
      ]
      expect(used.filter((n) => !nodes.includes(n)), id).toEqual([])
    }
  })
})

describe('desafios', () => {
  it.each(lessons.map((l) => [l.id, l] as const))('%s: desafios bem formados', (_, lesson) => {
    const { challenges, examOnly } = getAssessment(lesson.id)
    // sem desafios a lição nunca é concluída, e a prova da trilha fica bloqueada
    expect(challenges.length).toBeGreaterThan(0)

    const all = [...challenges, ...examOnly]
    expect(new Set(all.map((c) => c.id)).size).toBe(all.length)
    const steps = lesson.steps.map((s) => s.id)
    for (const c of all) {
      expect(steps, c.id).toContain(c.step)
      if (c.kind === 'quiz') expect(new Set(c.options).size, c.id).toBe(4)
    }
  })

  it('ids publicados não mudam, porque o progresso salvo depende deles', () => {
    // Desafio novo? Atualize com "pnpm test -u". Se algum id sumiu do arquivo, foi renomeado: desfaça.
    const ids = lessons.flatMap((l) => getAssessment(l.id).challenges.map((c) => `${l.id}/${c.id}`))
    expect(ids.sort()).toMatchSnapshot()
  })

  const terminal = lessons.flatMap((l) =>
    getAssessment(l.id).challenges.flatMap((c) => (c.kind === 'terminal' ? [[`${l.id}/${c.id}`, c] as const] : [])),
  )

  it.each(terminal)('%s: a solução é aceita e funciona no terminal', (key, challenge) => {
    const solution = SOLUTIONS[key]
    expect(solution, 'inclua uma resposta certa em SOLUTIONS').toBeDefined()
    expect(challenge.accept.test(solution)).toBe(true)
    expect(challenge.accept.test('hostname')).toBe(false)

    const [name, ...args] = solution.split(' ')
    const output = execute(name, args)
    expect(output.length).toBeGreaterThan(0)
    const failed = output.some((line) => typeof line !== 'string' && line.c === 'red')
    expect(failed, JSON.stringify(output)).toBe(false)
  })
})

describe('prova final', () => {
  it.each(tracks.map((t) => [t.id, t] as const))('%s: sorteia todas as questões, sem repetir', (_, track) => {
    for (let i = 0; i < 20; i++) {
      const exam = drawExam(track)
      expect(exam).toHaveLength(examSize(track))
      expect(new Set(exam.map((q) => q.key)).size).toBe(exam.length)
      for (const q of exam) expect([...q.options].sort()).toEqual([...q.quiz.options].sort())
    }
  })

  it('exige 70% de acertos, arredondando para cima', () => {
    expect(passMark(18)).toBe(13)
    expect(passMark(20)).toBe(14)
  })
})
