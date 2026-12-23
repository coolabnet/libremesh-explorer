import { useState } from 'react'
import { drawExam, passMark, type Track } from '../courses'
import { pendingLessons, recordPass, useProgress } from '../progress'

export default function Exam({ track }: { track: Track }) {
  const progress = useProgress()
  const pending = pendingLessons(progress, track)
  const [questions, setQuestions] = useState(() => drawExam(track))
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [submitted, setSubmitted] = useState(false)

  const total = questions.length
  const needed = passMark(total)
  const answered = Object.keys(answers).length
  const wrong = questions.filter((q) => answers[q.key] !== q.quiz.options[0])
  const score = total - wrong.length

  const header = (
    <header className="study-header">
      <a className="btn-ghost" href={`#/trilha/${track.id}`}>
        ← Trilha
      </a>
      <div>
        <h1>Prova final</h1>
        <span className="lesson-subtitle">{track.certificate}</span>
      </div>
    </header>
  )

  if (pending.length > 0 && !progress.exams[track.id]) {
    return (
      <div className="study">
        {header}
        <section className="challenge">
          <h2>🔒 A prova ainda está bloqueada</h2>
          <p>Para liberar, resolva os desafios destas lições:</p>
          <ul>
            {pending.map((l) => (
              <li key={l.id}>
                <a href={`#/licao/${l.id}`}>{l.title}</a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    )
  }

  if (submitted) {
    const passed = score >= needed
    const review = [...new Set(wrong.map((q) => q.lesson))]
    return (
      <div className="study">
        {header}
        <section className="challenge result" role="status">
          <div className="result-icon">{passed ? '🎓' : '📚'}</div>
          <h2>{passed ? 'Você passou na prova!' : 'Ainda não foi desta vez'}</h2>
          <p>
            Você acertou <strong>{score}</strong> de {total} questões (mínimo: {needed}).
          </p>
          {review.length > 0 && (
            <div className="result-review">
              <p>Vale a pena rever:</p>
              <ul>
                {review.map((l) => (
                  <li key={l.id}>
                    <a href={`#/licao/${l.id}/1`}>{l.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="result-actions">
            <button
              className={passed ? 'btn' : 'btn btn-primary'}
              onClick={() => {
                setQuestions(drawExam(track))
                setAnswers({})
                setSubmitted(false)
                window.scrollTo(0, 0)
              }}
            >
              Fazer outra prova
            </button>
            {passed && (
              <a className="btn btn-primary" href={`#/certificado/${track.id}`}>
                Pegar meu certificado →
              </a>
            )}
          </div>
        </section>
      </div>
    )
  }

  return (
    <div className="study">
      {header}
      <p className="study-intro">
        São {total} questões; acerte pelo menos {needed}. Não há limite de tempo nem de tentativas, e cada
        tentativa faz um novo sorteio de questões. Se você sair desta página, as respostas se perdem.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (score >= needed) recordPass(track.id, score, total)
          setSubmitted(true)
          window.scrollTo(0, 0)
        }}
      >
        {questions.map((q, i) => (
          <fieldset className="challenge question" key={q.key}>
            <legend>
              {i + 1}. {q.quiz.question}
            </legend>
            {q.options.map((o) => (
              <label key={o} className={answers[q.key] === o ? 'option selected' : 'option'}>
                <input
                  type="radio"
                  name={q.key}
                  checked={answers[q.key] === o}
                  onChange={() => setAnswers((a) => ({ ...a, [q.key]: o }))}
                />
                {o}
              </label>
            ))}
          </fieldset>
        ))}
        <div className="exam-bar">
          <span>
            {answered} de {total} respondidas
          </span>
          <button className="btn btn-primary" disabled={answered < total}>
            Entregar prova
          </button>
        </div>
      </form>
    </div>
  )
}
