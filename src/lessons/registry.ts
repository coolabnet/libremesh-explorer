import type { Lesson } from './types'
import { autoconfiguracao } from './autoconfiguracao'
import { clientToInternet } from './client-to-internet'
import { networkInterfaces } from './network-interfaces'
import { pirania } from './pirania'
import { whyLibreMesh } from './why-libremesh'
import { f1Rede } from './fundamentos/f1-rede'
import { f2Internet } from './fundamentos/f2-internet'
import { f3Ip } from './fundamentos/f3-ip'
import { f4Camadas } from './fundamentos/f4-camadas'
import { f5Wifi } from './fundamentos/f5-wifi'
import { f6Equipamentos } from './fundamentos/f6-equipamentos'

export const lessons: Lesson[] = [
  whyLibreMesh,
  clientToInternet,
  autoconfiguracao,
  pirania,
  networkInterfaces,
]

export const fundamentos: Lesson[] = [
  f1Rede,
  f2Internet,
  f3Ip,
  f4Camadas,
  f5Wifi,
  f6Equipamentos,
].map((l) => ({ ...l, badge: 'Iniciante' }))

export function getLesson(id: string): Lesson | undefined {
  return [...lessons, ...fundamentos].find((l) => l.id === id)
}
