import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Lesson } from '../lessons/types'
import { prefersReducedMotion } from '../motion'
import { useProgress, visitStep } from '../progress'
import ConnectionScene from './ConnectionScene'
import FirewallSimulator from './FirewallSimulator'
import NetworkDiagram from './NetworkDiagram'
import RadioScene from './RadioScene'
import { TerminalWindow } from './Terminal'

/** abaixo desta largura (px), os diagramas largos ficam ilegíveis */
const NARROW_STAGE = 600

type Depth = 'basico' | 'avancado'

export default function LessonShell({
  lesson,
  initialStep,
  onExit,
  onFinish,
}: {
  lesson: Lesson
  initialStep?: number
  onExit: () => void
  onFinish: () => void
}) {
  const { lastStep } = useProgress()
  const [index, setIndex] = useState(() => {
    // sem passo no endereço, retoma de onde a pessoa parou
    const start = initialStep ?? lastStep[lesson.id] ?? 0
    return Math.max(0, Math.min(lesson.steps.length - 1, Math.trunc(start) || 0))
  })
  const [playing, setPlaying] = useState(() => !prefersReducedMotion())
  const [depth, setDepth] = useState<Depth>('basico')

  const stageRef = useRef<HTMLElement>(null)
  const [narrow, setNarrow] = useState(false)
  useLayoutEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const measure = () => setNarrow(stage.clientWidth < NARROW_STAGE)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(stage)
    return () => observer.disconnect()
  }, [])

  const step = lesson.steps[index]
  const total = lesson.steps.length

  const goTo = useCallback(
    (i: number) => {
      setIndex(Math.max(0, Math.min(total - 1, i)))
      setPlaying(!prefersReducedMotion())
    },
    [total],
  )

  useEffect(() => visitStep(lesson.id, index), [lesson.id, index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // as setas movem o cursor quando se digita no terminal
      if (e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowRight') goTo(index + 1)
      if (e.key === 'ArrowLeft') goTo(index - 1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, goTo])

  if (!step) return null

  return (
    <div className="lesson">
      <header className="lesson-header">
        <button className="btn-ghost" onClick={onExit}>
          ← Trilha
        </button>
        <div className="lesson-header-titles">
          <h1>{lesson.title}</h1>
          <span className="lesson-subtitle">{lesson.subtitle}</span>
        </div>
        <div className="lesson-header-actions">
          <button
            className="btn-ghost"
            onClick={() => setPlaying((p) => !p)}
            title={playing ? 'Pausar animação' : 'Reproduzir animação'}
          >
            {playing ? '❚❚ Pausar' : '▶ Reproduzir'}
          </button>
        </div>
      </header>

      <main className="lesson-body">
        <section className="narrative">
          <div className="depth-tabs" role="tablist">
            <button
              role="tab"
              aria-selected={depth === 'basico'}
              className={depth === 'basico' ? 'tab active' : 'tab'}
              onClick={() => setDepth('basico')}
            >
              Básico
            </button>
            <button
              role="tab"
              aria-selected={depth === 'avancado'}
              className={depth === 'avancado' ? 'tab active' : 'tab'}
              onClick={() => setDepth('avancado')}
              disabled={!step.advanced?.length}
            >
              Aprofundar
            </button>
          </div>

          <h2 className="step-title">{step.title}</h2>

          <div className="prose">
            {step.basic.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {depth === 'avancado' &&
            step.advanced?.map((b) => (
              <div className="advanced" key={b.title}>
                <h3>{b.title}</h3>
                {b.paragraphs.map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            ))}

          {step.legend && (
            <ul className="legend">
              {step.legend.map((l) => (
                <li key={l.label}>
                  <span className="swatch" style={{ background: l.swatch }} />
                  {l.label}
                </li>
              ))}
            </ul>
          )}

          {step.terminal && (
            <div className="lesson-terminal">
              <h3 className="lesson-terminal-title">💻 Terminal — experimente</h3>
              <TerminalWindow
                key={step.id}
                chips={step.terminal.chips}
                demo={step.terminal.demo}
                welcome={step.terminal.intro}
                compact
                hideDemo
              />
            </div>
          )}
        </section>

        <section className={playing ? 'stage' : 'stage stage-paused'} ref={stageRef}>
          {step.firewall && <FirewallSimulator key={step.id} spec={step.firewall} playing={playing} />}
          {step.radio && <RadioScene key={step.id} scene={step.radio} playing={playing} narrow={narrow} />}
          {step.connection && <ConnectionScene key={step.id} scene={step.connection} playing={playing} narrow={narrow} />}
          {step.diagram && <NetworkDiagram key={step.id} diagram={step.diagram} playing={playing} narrow={narrow} />}
        </section>
      </main>

      <footer className="stepper">
        <button className="btn" onClick={() => goTo(index - 1)} disabled={index === 0}>
          ← Anterior
        </button>
        <div className="dots">
          {lesson.steps.map((s, i) => (
            <button
              key={s.id}
              className={i === index ? 'dot active' : 'dot'}
              onClick={() => goTo(i)}
              title={s.title}
              aria-label={`Passo ${i + 1}: ${s.title}`}
            />
          ))}
        </div>
        <span className="step-count">
          {index + 1} / {total}
        </span>
        {index === total - 1 ? (
          <button className="btn btn-primary" onClick={onFinish}>
            Ir para os desafios →
          </button>
        ) : (
          <button className="btn" onClick={() => goTo(index + 1)}>
            Próximo →
          </button>
        )}
      </footer>
    </div>
  )
}
