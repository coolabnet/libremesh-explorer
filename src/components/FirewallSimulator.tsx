import { Fragment, useEffect, useState } from 'react'
import { packets, rulesFor, sources, stages, trace, type PacketId, type SourceId } from '../firewall'
import type { FirewallSpec } from '../lessons/types'
import { prefersReducedMotion } from '../motion'

const STEP_MS = 650

const TONE_ICON = { ok: '✓', redirect: '↪', block: '✕', next: '↓' }

export default function FirewallSimulator({ spec, playing }: { spec: FirewallSpec; playing: boolean }) {
  const [source, setSource] = useState<SourceId>(spec.sources[0])
  const [packet, setPacket] = useState<PacketId>(spec.packets[0])
  const mode = spec.mode ?? 'normal'
  // no exemplo básico os comandos do ufw são reais; no Pirania, só uma comparação
  const [syntax, setSyntax] = useState<'nft' | 'ufw'>(mode === 'basico' ? 'ufw' : 'nft')
  const [pos, setPos] = useState(0)

  const rules = rulesFor(mode)
  const { visited, outcomes, verdict } = trace(mode, sources[source], packets[packet])
  const done = pos >= visited.length

  useEffect(() => {
    if (done) return
    if (prefersReducedMotion()) {
      setPos(visited.length)
      return
    }
    if (!playing) return
    const t = setTimeout(() => setPos((p) => p + 1), STEP_MS)
    return () => clearTimeout(t)
  }, [playing, done, pos, visited.length])

  const replay = () => setPos(0)

  return (
    <div className="fw">
      <Picker
        label="Quem envia?"
        ids={spec.sources}
        items={sources}
        value={source}
        onChange={(id) => {
          setSource(id)
          replay()
        }}
      />
      <Picker
        label="Qual pacote?"
        ids={spec.packets}
        items={packets}
        value={packet}
        onChange={(id) => {
          setPacket(id)
          replay()
        }}
      />

      <div className="fw-bar">
        <div className="fw-syntax" role="group" aria-label="Como mostrar as regras">
          <button aria-pressed={syntax === 'nft'} onClick={() => setSyntax('nft')}>
            {mode === 'basico' ? 'No nftables' : 'Regra real (nftables)'}
          </button>
          <button aria-pressed={syntax === 'ufw'} onClick={() => setSyntax('ufw')}>
            {mode === 'basico' ? 'No ufw' : 'Parecido no ufw'}
          </button>
        </div>
        <button className="btn-ghost" onClick={replay}>
          ↻ Repetir
        </button>
      </div>

      <ol className="fw-rules">
        {rules.map((rule, i) => {
          const order = visited.indexOf(i)
          const reached = order >= 0 && order < pos
          const state = order >= 0 && order === pos ? 'current' : reached ? outcomes[i] : done ? 'skipped' : 'waiting'
          const newStage = i === 0 || rules[i - 1].stage !== rule.stage
          const code = syntax === 'nft' ? rule.nft : rule.ufw
          return (
            <Fragment key={rule.id}>
              {newStage && (
                <li className="fw-stage">
                  {stages[rule.stage].title} <code>{stages[rule.stage].chain}</code>
                </li>
              )}
              <li className={`fw-rule fw-${state} fw-tone-${rule.tone}`}>
                <span className="fw-mark" aria-hidden="true">
                  {state === 'hit' ? TONE_ICON[rule.tone] : state === 'current' ? '●' : i + 1}
                </span>
                <span className="fw-text">
                  <strong>{rule.ask}</strong>
                  {code ? <code>{code}</code> : <em>sem comando equivalente no ufw</em>}
                </span>
                <span className="fw-action">
                  {state === 'miss' ? 'não → próxima' : state === 'hit' ? `sim → ${rule.action}` : rule.action}
                </span>
              </li>
            </Fragment>
          )
        })}
      </ol>

      <div className={done ? `fw-verdict fw-verdict-${verdict.tone}` : 'fw-verdict'} role="status">
        {done ? (
          <>
            <strong>
              {TONE_ICON[verdict.tone]} {verdict.title}
            </strong>
            <span>{verdict.text}</span>
          </>
        ) : (
          <span>Avaliando as regras, de cima para baixo…</span>
        )}
      </div>
    </div>
  )
}

function Picker<T extends string>({
  label,
  ids,
  items,
  value,
  onChange,
}: {
  label: string
  ids: T[]
  items: Record<T, { label: string; detail: string }>
  value: T
  onChange: (id: T) => void
}) {
  return (
    <div className="fw-picker" role="group" aria-label={label}>
      <span className="fw-picker-label">{label}</span>
      {ids.map((id) => (
        <button key={id} aria-pressed={id === value} onClick={() => onChange(id)}>
          <strong>{items[id].label}</strong>
          <small>{items[id].detail}</small>
        </button>
      ))}
    </div>
  )
}
