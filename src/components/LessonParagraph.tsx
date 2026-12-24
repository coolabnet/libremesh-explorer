import { useId, useState } from 'react'
import type { GlossaryTerm } from '../glossary'
import type { Segment } from '../glossary-match'

/** Parágrafo da lição; tocar num termo sublinhado abre a definição logo abaixo. */
export default function LessonParagraph({ segments }: { segments: Segment[] }) {
  const [open, setOpen] = useState<GlossaryTerm | null>(null)
  const id = useId()

  return (
    <>
      <p>
        {segments.map((s, i) =>
          typeof s === 'string' ? (
            s
          ) : (
            <button
              key={i}
              type="button"
              className="term-link"
              aria-expanded={open === s.term}
              aria-controls={open === s.term ? id : undefined}
              onClick={() => setOpen(open === s.term ? null : s.term)}
              onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}
            >
              {s.text}
            </button>
          ),
        )}
      </p>
      {/* sempre presente, para o leitor de tela anunciar a definição quando ela aparece */}
      <div id={id} role="status">
        {open && (
          <div className="term-note">
            <strong>{open.term}</strong>
            <span>{open.definition}</span>
          </div>
        )}
      </div>
    </>
  )
}
