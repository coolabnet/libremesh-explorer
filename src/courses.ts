import { getAssessment, shuffle } from './challenges'
import type { QuizChallenge } from './challenges/types'
import { fundamentos, lessons } from './lessons/registry'
import type { Lesson } from './lessons/types'

export type TrackId = 'libremesh' | 'fundamentos'

export interface Track {
  id: TrackId
  title: string
  note: string
  /** nome do curso impresso no certificado */
  certificate: string
  lessons: Lesson[]
  /** quantas questões de cada lição caem na prova */
  examPerLesson: number
}

/** fração mínima de acertos para passar na prova */
export const PASS_RATE = 0.7

export const tracks: Track[] = [
  {
    id: 'libremesh',
    title: 'LibreMesh',
    note: 'Do firmware livre ao portal cativo: entenda cada peça de uma rede mesh comunitária.',
    certificate: 'Redes Mesh Comunitárias com LibreMesh',
    lessons,
    examPerLesson: 3,
  },
  {
    id: 'fundamentos',
    title: 'Fundamentos de Redes',
    note: 'Nunca estudou redes? Comece por aqui: lições do zero, com animações e comandos para experimentar no terminal.',
    certificate: 'Fundamentos de Redes',
    lessons: fundamentos,
    examPerLesson: 2,
  },
]

export const getTrack = (id: string): Track | undefined => tracks.find((t) => t.id === id)

export const trackOfLesson = (lessonId: string): Track =>
  tracks.find((t) => t.lessons.some((l) => l.id === lessonId)) ?? tracks[0]

export const examSize = (track: Track) => track.lessons.length * track.examPerLesson

export const passMark = (total: number) => Math.ceil(total * PASS_RATE)

export interface ExamQuestion {
  key: string
  lesson: Lesson
  quiz: QuizChallenge
  options: string[]
}

/** Sorteia uma prova nova, com o mesmo número de questões por lição. */
export function drawExam(track: Track): ExamQuestion[] {
  return track.lessons.flatMap((lesson) => {
    const { challenges, examOnly } = getAssessment(lesson.id)
    const pool = [...challenges.filter((c): c is QuizChallenge => c.kind === 'quiz'), ...examOnly]
    return shuffle(pool)
      .slice(0, track.examPerLesson)
      .map((quiz) => ({
        key: `${lesson.id}/${quiz.id}`,
        lesson,
        quiz,
        options: shuffle(quiz.options),
      }))
  })
}
