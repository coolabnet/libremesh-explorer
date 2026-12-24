import { useState } from 'react'
import { getAssessment } from '../challenges'
import { examSize, passMark, tracks, type Track } from '../courses'
import { guidedModels } from '../install/devices'
import type { Lesson } from '../lessons/types'
import {
  isLessonDone,
  isLessonStarted,
  pendingLessons,
  resetProgress,
  useProgress,
  type Progress,
} from '../progress'
import ProgressBar from './ProgressBar'

export default function Home({ track }: { track: Track }) {
  const progress = useProgress()
  const pending = pendingLessons(progress, track)
  const done = track.lessons.length - pending.length

  return (
    <div className="home">
      <header className="hero">
        <div className="hero-badge">Curso livre e gratuito · com certificado</div>
        <h1>
          LibreMesh <span className="hero-accent">Explorer</span>
        </h1>
        <p className="hero-lede">
          Aprenda, passo a passo e com animações, como funciona o <strong>LibreMesh</strong>, o sistema
          que transforma roteadores comuns nos nós de uma rede livre, aberta e descentralizada.
        </p>
        <ol className="how">
          <li>Estude as lições</li>
          <li>Resolva os desafios</li>
          <li>Passe na prova final</li>
          <li>Ganhe o certificado</li>
        </ol>
        <div className="hero-links">
          <a className="hero-glossary" href="#/glossario">
            📖 Glossário de termos
          </a>
          <a className="hero-glossary" href="#/terminal">
            🖥️ Terminal
          </a>
        </div>
      </header>

      <section className="track-panel install-promo">
        <span className="install-promo-icon" aria-hidden="true">
          🛠️
        </span>
        <div className="track-panel-info">
          <h2>Instale o LibreMesh no seu roteador</h2>
          <p>Um passo a passo guiado, com treino antes de mexer no aparelho e ajuda se algo der errado.</p>
          <ul className="install-models" aria-label="Modelos com passo a passo">
            {guidedModels.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
        <a className="btn btn-primary" href="#/instalar">
          Escolher meu roteador →
        </a>
      </section>

      <nav className="section-tabs" aria-label="Trilhas">
        {tracks.map((t) => (
          <a
            key={t.id}
            href={`#/trilha/${t.id}`}
            aria-current={t.id === track.id ? 'page' : undefined}
            className={t.id === track.id ? 'stab active' : 'stab'}
          >
            {t.title}
            {t.id === 'fundamentos' && <span className="tab-hint"> · para iniciantes</span>}
          </a>
        ))}
      </nav>

      <p className="section-note">{track.note}</p>

      <section className="track-panel">
        <div className="track-panel-info">
          <strong>
            {done} de {track.lessons.length} lições concluídas
          </strong>
          <ProgressBar value={done} max={track.lessons.length} label="Lições concluídas" />
        </div>
        <NextAction track={track} progress={progress} next={pending[0]} />
      </section>

      <section className="lessons">
        {track.lessons.map((lesson) => (
          <LessonCard key={lesson.id} lesson={lesson} progress={progress} />
        ))}
        <FinalCard track={track} progress={progress} pending={pending.length} />
        {track.id === 'libremesh' && (
          <a className="card" href="#/instalar">
            <div className="card-top">
              <span className="card-order">🛠️</span>
              <span className="card-badge">Na prática</span>
            </div>
            <h2>Instale no seu roteador</h2>
            <p className="card-subtitle">Do firmware de fábrica à rede mesh</p>
            <p className="card-blurb">
              Terminou as lições? Ponha em prática: siga o passo a passo e transforme um roteador num nó LibreMesh.
            </p>
            <span className="card-cta">Ver os aparelhos →</span>
          </a>
        )}
      </section>

      <footer className="home-footer">
        <p>
          Projeto educacional de código aberto. Conteúdo baseado na documentação oficial do{' '}
          <a href="https://libremesh.org" target="_blank" rel="noreferrer">
            LibreMesh
          </a>
          .
        </p>
        <p className="home-footer-love">
          Feito com <span className="heart">💚</span> pela{' '}
          <a href="https://coolab.org/" target="_blank" rel="noreferrer">
            Coolab
          </a>
        </p>
        <ResetProgress />
      </footer>
    </div>
  )
}

function NextAction({ track, progress, next }: { track: Track; progress: Progress; next?: Lesson }) {
  if (progress.exams[track.id]) {
    return (
      <a className="btn btn-primary" href={`#/certificado/${track.id}`}>
        🎓 Ver certificado
      </a>
    )
  }
  if (!next) {
    return (
      <a className="btn btn-primary" href={`#/prova/${track.id}`}>
        Fazer a prova final →
      </a>
    )
  }
  const started = track.lessons.some((l) => isLessonStarted(progress, l.id))
  return (
    <a className="btn btn-primary" href={`#/licao/${next.id}`}>
      {started ? 'Continuar' : 'Começar'}: {next.title} →
    </a>
  )
}

function LessonCard({ lesson, progress }: { lesson: Lesson; progress: Progress }) {
  const order = String(lesson.order).padStart(2, '0')

  if (!lesson.available) {
    return (
      <article className="card card-disabled">
        <div className="card-top">
          <span className="card-order">{order}</span>
        </div>
        <h2>{lesson.title}</h2>
        <p className="card-subtitle">{lesson.subtitle}</p>
        <p className="card-blurb">{lesson.blurb}</p>
        <span className="card-cta card-cta-muted">Em breve</span>
      </article>
    )
  }

  const { challenges } = getAssessment(lesson.id)
  const solved = challenges.filter((c) => progress.solved[lesson.id]?.includes(c.id)).length
  const done = isLessonDone(progress, lesson.id)
  const started = isLessonStarted(progress, lesson.id)

  return (
    <a className={done ? 'card card-done' : 'card'} href={`#/licao/${lesson.id}`}>
      <div className="card-top">
        <span className="card-order">{order}</span>
        {done ? (
          <span className="card-badge card-badge-done">✓ Concluída</span>
        ) : started ? (
          <span className="card-badge">Em andamento</span>
        ) : (
          lesson.badge && <span className="card-badge">{lesson.badge}</span>
        )}
      </div>
      <h2>{lesson.title}</h2>
      <p className="card-subtitle">{lesson.subtitle}</p>
      <p className="card-blurb">{lesson.blurb}</p>
      <div className="card-foot">
        <span className="card-cta">
          {done ? 'Rever lição' : started ? 'Continuar lição' : 'Começar lição'} →
        </span>
        <span className="card-count">
          {solved}/{challenges.length} desafios
        </span>
      </div>
    </a>
  )
}

function FinalCard({ track, progress, pending }: { track: Track; progress: Progress; pending: number }) {
  const total = examSize(track)
  const result = progress.exams[track.id]
  const locked = pending > 0 && !result

  return (
    <article className={locked ? 'card card-final card-disabled' : 'card card-final'}>
      <div className="card-top">
        <span className="card-order">{locked ? '🔒' : '🎓'}</span>
        <span className="card-badge">Certificado</span>
      </div>
      <h2>Prova final</h2>
      <p className="card-subtitle">{track.certificate}</p>
      <p className="card-blurb">
        {total} questões sorteadas de todas as lições. Acerte pelo menos {passMark(total)} para ganhar o
        certificado. Pode tentar quantas vezes quiser.
      </p>
      {result ? (
        <div className="card-foot">
          <a className="card-cta" href={`#/certificado/${track.id}`}>
            Ver certificado →
          </a>
          <span className="card-count">
            {result.score}/{result.total} acertos
          </span>
        </div>
      ) : locked ? (
        <span className="card-cta card-cta-muted">
          {pending === 1 ? 'Falta 1 lição' : `Faltam ${pending} lições`}
        </span>
      ) : (
        <a className="card-cta" href={`#/prova/${track.id}`}>
          Fazer a prova →
        </a>
      )}
    </article>
  )
}

function ResetProgress() {
  const [asking, setAsking] = useState(false)
  if (!asking) {
    return (
      <p>
        Seu progresso fica salvo só neste navegador.{' '}
        <button className="btn-link" onClick={() => setAsking(true)}>
          Apagar progresso
        </button>
      </p>
    )
  }
  return (
    <p role="alert">
      Apagar desafios, provas, certificados e o passo a passo de instalação deste navegador? Não dá para desfazer.{' '}
      <button
        className="btn-link"
        onClick={() => {
          resetProgress()
          setAsking(false)
        }}
      >
        Sim, apagar
      </button>{' '}
      <button className="btn-link" onClick={() => setAsking(false)} autoFocus>
        Cancelar
      </button>
    </p>
  )
}
