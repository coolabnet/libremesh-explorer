import { useState } from 'react'
import type { Lesson } from '../lessons/types'

type Section = 'libremesh' | 'fundamentos'

export default function Home({
  lessons,
  fundamentos,
  onOpen,
}: {
  lessons: Lesson[]
  fundamentos: Lesson[]
  onOpen: (id: string) => void
}) {
  const [section, setSection] = useState<Section>('libremesh')
  const list = section === 'libremesh' ? lessons : fundamentos

  return (
    <div className="home">
      <header className="hero">
        <div className="hero-badge">Redes mesh comunitárias · explicadas de forma visual</div>
        <h1>
          LibreMesh <span className="hero-accent">Explorer</span>
        </h1>
        <p className="hero-lede">
          Entenda, passo a passo e com animações, como funciona o{' '}
          <strong>LibreMesh</strong> — o sistema que transforma roteadores comuns nos nós de uma
          rede livre, aberta e descentralizada.
        </p>
        <div className="hero-pills">
          <span>batman-adv</span>
          <span>Babel</span>
          <span>anycast</span>
          <span>shared-state</span>
          <span>Pirania</span>
        </div>
        <div className="hero-links">
          <a className="hero-glossary" href="#/glossario">
            📖 Glossário de termos
          </a>
          <a className="hero-glossary" href="#/terminal">
            🖥️ Terminal
          </a>
        </div>
      </header>

      <div className="section-tabs" role="tablist">
        <button
          role="tab"
          aria-selected={section === 'libremesh'}
          className={section === 'libremesh' ? 'stab active' : 'stab'}
          onClick={() => setSection('libremesh')}
        >
          LibreMesh
        </button>
        <button
          role="tab"
          aria-selected={section === 'fundamentos'}
          className={section === 'fundamentos' ? 'stab active' : 'stab'}
          onClick={() => setSection('fundamentos')}
        >
          Fundamentos de Redes <span className="tab-hint">· para iniciantes</span>
        </button>
      </div>

      {section === 'fundamentos' && (
        <p className="section-note">
          Nunca estudou redes? Comece por aqui — lições do zero, com animações e comandos para
          experimentar no terminal.
        </p>
      )}

      <section className="lessons">
        {list.map((lesson) => (
          <article
            key={lesson.id}
            className={lesson.available ? 'card' : 'card card-disabled'}
            onClick={() => lesson.available && onOpen(lesson.id)}
          >
            <div className="card-top">
              <span className="card-order">{String(lesson.order).padStart(2, '0')}</span>
              {lesson.badge && <span className="card-badge">{lesson.badge}</span>}
            </div>
            <h2>{lesson.title}</h2>
            <p className="card-subtitle">{lesson.subtitle}</p>
            <p className="card-blurb">{lesson.blurb}</p>
            {lesson.available ? (
              <span className="card-cta">Começar lição →</span>
            ) : (
              <span className="card-cta card-cta-muted">Em breve</span>
            )}
          </article>
        ))}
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
          <a href="https://www.coolab.org/" target="_blank" rel="noreferrer">
            Coolab
          </a>
        </p>
      </footer>
    </div>
  )
}
