import { fundamentosAssessments } from './fundamentos'
import { libremeshAssessments } from './libremesh'
import type { LessonAssessment } from './types'

const assessments: Record<string, LessonAssessment> = {
  ...libremeshAssessments,
  ...fundamentosAssessments,
}

const EMPTY: LessonAssessment = { challenges: [], examOnly: [] }

export const getAssessment = (lessonId: string): LessonAssessment => assessments[lessonId] ?? EMPTY

export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
