// Desafios que avaliam cada lição (no estilo freeCodeCamp).

interface ChallengeBase {
  /** único dentro da lição; o progresso salvo no navegador depende dele, então não renomeie */
  id: string
  /** id do passo da lição a rever em caso de erro */
  step: string
  /** mostrado depois do acerto */
  explain: string
}

export interface QuizChallenge extends ChallengeBase {
  kind: 'quiz'
  question: string
  /** a PRIMEIRA opção é a correta; a ordem é embaralhada na tela */
  options: string[]
}

export interface TerminalChallenge extends ChallengeBase {
  kind: 'terminal'
  task: string
  /** testado contra o comando digitado, com espaços normalizados */
  accept: RegExp
  hint: string
}

export type Challenge = QuizChallenge | TerminalChallenge

export interface LessonAssessment {
  /** precisam ser resolvidos para concluir a lição */
  challenges: Challenge[]
  /** questões que só aparecem na prova final (somadas aos quizzes da lição no sorteio) */
  examOnly: QuizChallenge[]
}

export const quiz = (
  id: string,
  step: string,
  question: string,
  options: string[],
  explain: string,
): QuizChallenge => ({ kind: 'quiz', id, step, question, options, explain })

export const term = (
  id: string,
  step: string,
  task: string,
  accept: RegExp,
  hint: string,
  explain: string,
): TerminalChallenge => ({ kind: 'terminal', id, step, task, accept, hint, explain })
