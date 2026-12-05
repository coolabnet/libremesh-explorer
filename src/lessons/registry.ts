import type { Lesson } from './types'
import { autoconfiguracao } from './autoconfiguracao'
import { clientToInternet } from './client-to-internet'
import { networkInterfaces } from './network-interfaces'
import { pirania } from './pirania'
import { whyLibreMesh } from './why-libremesh'

export const lessons: Lesson[] = [
  whyLibreMesh,
  clientToInternet,
  autoconfiguracao,
  pirania,
  networkInterfaces,
]

export function getLesson(id: string): Lesson | undefined {
  return lessons.find((l) => l.id === id)
}
