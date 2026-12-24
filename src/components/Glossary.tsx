import { useMemo, useState } from 'react'
import { glossary } from '../glossary'

export default function Glossary({ onBack }: { onBack: () => void }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return glossary
    return glossary
      .map((group) => ({
        ...group,
        terms: group.terms.filter(
          (t) =>
            t.term.toLowerCase().includes(q) ||
            t.definition.toLowerCase().includes(q),
        ),
      }))
      .filter((group) => group.terms.length > 0)
  }, [query])

  return (
    <div className="glossary">
      <header className="glossary-header">
        <button className="btn-ghost" onClick={onBack}>
          ← Início
        </button>
        <h1>Glossário</h1>
        <span className="glossary-subtitle">Termos do LibreMesh e das redes mesh</span>
      </header>

      <div className="glossary-search">
        <input
          type="search"
          aria-label="Buscar um termo no glossário"
          placeholder="Buscar um termo…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
      </div>

      <main className="glossary-body">
        {filtered.map((group) => (
          <section className="glossary-group" key={group.category}>
            <h2>{group.category}</h2>
            <dl className="glossary-list">
              {group.terms.map((t) => (
                <div className="term" key={t.term}>
                  <dt>{t.term}</dt>
                  <dd>{t.definition}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}

        {filtered.length === 0 && (
          <p className="glossary-empty">Nada encontrado para “{query}”.</p>
        )}
      </main>
    </div>
  )
}
