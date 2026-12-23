import { useState } from 'react'
import { getAssessment, shuffle } from '../challenges'
import type { Challenge, QuizChallenge, TerminalChallenge } from '../challenges/types'
import { trackOfLesson } from '../courses'
import type { Lesson } from '../lessons/types'
import { isLessonDone, pendingLessons, solveChallenge, useProgress } from '../progress'
import ProgressBar from './ProgressBar'
import { TerminalWindow } from './Terminal'

export default function Challenges({ lesson }: { lesson: Lesson }) {
  const progress = useProgress()
  const { challenges } = getAssessment(lesson.id)
  const solved = progress.solved[lesson.id] ?? []
  const track = trackOfLesson(lesson.id)

  // começa no primeiro desafio pendente; com tudo resolvido, recomeça para revisão
  const [index, setIndex] = useState(() =>
    Math.max(0, challenges.findIndex((c) => !solved.includes(c.id))),
  )
  const [finished, setFinished] = useState(false)

  const advance = () => {
    if (index + 1 < challenges.length) return setIndex(index + 1)
    const pending = challenges.findIndex((c) => !solved.includes(c.id))
    if (pending >= 0) return setIndex(pending)
    setFinished(true)
  }

  const challenge = challenges[index]
  const showSummary = finished && isLessonDone(progress, lesson.id)

  return (
    <div className="study">
      <header className="study-header">
        <a className="btn-ghost" href={`#/licao/${lesson.id}`}>
          ← Lição
        </a>
        <div>
          <h1>Desafios</h1>
          <span className="lesson-subtitle">{lesson.title}</span>
        </div>
      </header>

      <ProgressBar
        value={challenges.filter((c) => solved.includes(c.id)).length}
        max={challenges.length}
        label="Desafios resolvidos"
      />

      {showSummary ? (
        <Summary next={pendingLessons(progress, track)[0]} trackId={track.id} />
      ) : challenge ? (
        <>
          <nav className="dots study-dots" aria-label="Desafios">
            {challenges.map((c, i) => (
              <button
                key={c.id}
                className={`qdot${i === index ? ' active' : ''}${solved.includes(c.id) ? ' done' : ''}`}
                onClick={() => setIndex(i)}
                aria-current={i === index ? 'step' : undefined}
                aria-label={`Desafio ${i + 1}${solved.includes(c.id) ? ' (resolvido)' : ''}`}
              >
                {solved.includes(c.id) ? '✓' : i + 1}
              </button>
            ))}
          </nav>
          <ChallengeCard key={challenge.id} lesson={lesson} challenge={challenge} onNext={advance} />
        </>
      ) : (
        <p>Esta lição ainda não tem desafios.</p>
      )}
    </div>
  )
}

function ChallengeCard({
  lesson,
  challenge,
  onNext,
}: {
  lesson: Lesson
  challenge: Challenge
  onNext: () => void
}) {
  const [correct, setCorrect] = useState(false)
  const pass = () => {
    setCorrect(true)
    solveChallenge(lesson.id, challenge.id)
  }

  return (
    <section className="challenge">
      <span className="challenge-kind">{challenge.kind === 'quiz' ? 'Pergunta' : 'Prática no terminal'}</span>
      {challenge.kind === 'quiz' ? (
        <Quiz challenge={challenge} lesson={lesson} correct={correct} onCorrect={pass} />
      ) : (
        <TerminalTask challenge={challenge} lesson={lesson} correct={correct} onCorrect={pass} />
      )}
      {correct && (
        <div className="feedback feedback-ok" role="status">
          <p>
            <strong>Isso mesmo!</strong> {challenge.explain}
          </p>
          <button className="btn btn-primary" onClick={onNext} autoFocus={challenge.kind === 'quiz'}>
            Continuar →
          </button>
        </div>
      )}
    </section>
  )
}

interface TaskProps<C> {
  challenge: C
  lesson: Lesson
  correct: boolean
  onCorrect: () => void
}

function Quiz({ challenge, lesson, correct, onCorrect }: TaskProps<QuizChallenge>) {
  const [options] = useState(() => shuffle(challenge.options))
  const [choice, setChoice] = useState<string>()
  const [wrong, setWrong] = useState(false)

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (choice === challenge.options[0]) {
          setWrong(false)
          onCorrect()
        } else setWrong(true)
      }}
    >
      <fieldset className="question" disabled={correct}>
        <legend>{challenge.question}</legend>
        {options.map((o) => (
          <label key={o} className={choice === o ? 'option selected' : 'option'}>
            <input
              type="radio"
              name={challenge.id}
              checked={choice === o}
              onChange={() => {
                setChoice(o)
                setWrong(false)
              }}
            />
            {o}
          </label>
        ))}
      </fieldset>
      {wrong && (
        <p className="feedback feedback-bad" role="status">
          Ainda não. Tente outra opção ou <ReviewLink lesson={lesson} step={challenge.step} />.
        </p>
      )}
      {!correct && (
        <button className="btn btn-primary" disabled={!choice}>
          Verificar resposta
        </button>
      )}
    </form>
  )
}

function TerminalTask({ challenge, lesson, correct, onCorrect }: TaskProps<TerminalChallenge>) {
  const [hint, setHint] = useState(false)

  return (
    <>
      <h2 className="challenge-task">{challenge.task}</h2>
      <TerminalWindow
        compact
        hideDemo
        chips={[]}
        welcome={['Digite o comando e tecle Enter.', '']}
        onCommand={(cmd) => {
          if (!correct && challenge.accept.test(cmd)) onCorrect()
        }}
      />
      {!correct && (
        <div className="challenge-help">
          {hint ? (
            <p role="status">
              💡 {challenge.hint} Se precisar, <ReviewLink lesson={lesson} step={challenge.step} />.
            </p>
          ) : (
            <button className="btn" onClick={() => setHint(true)}>
              💡 Ver dica
            </button>
          )}
        </div>
      )}
    </>
  )
}

function ReviewLink({ lesson, step }: { lesson: Lesson; step: string }) {
  const i = lesson.steps.findIndex((s) => s.id === step)
  if (i < 0) return <a href={`#/licao/${lesson.id}/1`}>reveja a lição</a>
  return (
    <a href={`#/licao/${lesson.id}/${i + 1}`}>
      reveja “{lesson.steps[i].title}”
    </a>
  )
}

function Summary({ next, trackId }: { next?: Lesson; trackId: string }) {
  return (
    <section className="challenge result" role="status">
      <div className="result-icon">🎉</div>
      <h2>Lição concluída!</h2>
      <p>
        {next
          ? 'Você resolveu todos os desafios. Siga para a próxima lição da trilha.'
          : 'Você concluiu todas as lições desta trilha. A prova final está liberada!'}
      </p>
      <div className="result-actions">
        <a className="btn" href={`#/trilha/${trackId}`}>
          Ver trilha
        </a>
        {next ? (
          <a className="btn btn-primary" href={`#/licao/${next.id}`}>
            {next.title} →
          </a>
        ) : (
          <a className="btn btn-primary" href={`#/prova/${trackId}`}>
            Fazer a prova final →
          </a>
        )}
      </div>
    </section>
  )
}
