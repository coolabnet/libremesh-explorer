// Progresso do estudante. O site é estático: tudo fica só no localStorage deste navegador.
import { useSyncExternalStore } from 'react'
import { getAssessment } from './challenges'
import type { Track, TrackId } from './courses'

const KEY = 'libremesh-explorer:progress:v1'

export interface ExamResult {
  score: number
  total: number
  /** data ISO da aprovação */
  date: string
}

export interface Progress {
  /** ids dos desafios resolvidos, por lição */
  solved: Record<string, string[]>
  /** último passo visitado, por lição (índice a partir de 0) */
  lastStep: Record<string, number>
  /** provas em que a pessoa foi aprovada */
  exams: Partial<Record<TrackId, ExamResult>>
  /** nome impresso no certificado */
  name: string
}

const EMPTY: Progress = { solved: {}, lastStep: {}, exams: {}, name: '' }

function load(): Progress {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved && typeof saved === 'object' ? { ...EMPTY, ...saved } : EMPTY
  } catch {
    return EMPTY
  }
}

let state = load()
const listeners = new Set<() => void>()

function update(next: Progress) {
  state = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // armazenamento bloqueado ou cheio: o progresso vale só até fechar a página
  }
  listeners.forEach((l) => l())
}

// mantém várias abas em sincronia
window.addEventListener('storage', (e) => {
  if (e.key !== KEY && e.key !== null) return
  state = load()
  listeners.forEach((l) => l())
})

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export const useProgress = () => useSyncExternalStore(subscribe, () => state)

export function solveChallenge(lessonId: string, challengeId: string) {
  const done = state.solved[lessonId] ?? []
  if (done.includes(challengeId)) return
  update({ ...state, solved: { ...state.solved, [lessonId]: [...done, challengeId] } })
}

export function visitStep(lessonId: string, step: number) {
  if (state.lastStep[lessonId] === step) return
  update({ ...state, lastStep: { ...state.lastStep, [lessonId]: step } })
}

/** Guarda a aprovação, mantendo a melhor nota. */
export function recordPass(trackId: TrackId, score: number, total: number) {
  const best = state.exams[trackId]
  if (best && best.score / best.total >= score / total) return
  const result = { score, total, date: new Date().toISOString() }
  update({ ...state, exams: { ...state.exams, [trackId]: result } })
}

export const setName = (name: string) => update({ ...state, name })

export const resetProgress = () => update(EMPTY)

export function isLessonDone(p: Progress, lessonId: string): boolean {
  const { challenges } = getAssessment(lessonId)
  const solved = p.solved[lessonId] ?? []
  return challenges.length > 0 && challenges.every((c) => solved.includes(c.id))
}

export const isLessonStarted = (p: Progress, lessonId: string) =>
  lessonId in p.lastStep || lessonId in p.solved

export const pendingLessons = (p: Progress, track: Track) =>
  track.lessons.filter((l) => !isLessonDone(p, l.id))
