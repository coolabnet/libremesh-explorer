import type { Lesson } from './types'
import { autoconfiguracao } from './autoconfiguracao'
import { clientToInternet } from './client-to-internet'
import { conexoesEFirewall } from './conexoes-e-firewall'
import { networkInterfaces } from './network-interfaces'
import { pirania } from './pirania'
import { whyLibreMesh } from './why-libremesh'
import { f1Rede } from './fundamentos/f1-rede'
import { f2Internet } from './fundamentos/f2-internet'
import { f3Ip } from './fundamentos/f3-ip'
import { f4Camadas } from './fundamentos/f4-camadas'
import { f5Wifi } from './fundamentos/f5-wifi'
import { f6Equipamentos } from './fundamentos/f6-equipamentos'
import { f7Subredes } from './fundamentos/f7-subredes'
import { f8Dns } from './fundamentos/f8-dns'
import { f9Ipv6 } from './fundamentos/f9-ipv6'
import { f10Cabos } from './fundamentos/f10-cabos'

export const lessons: Lesson[] = [
  whyLibreMesh,
  clientToInternet,
  autoconfiguracao,
  networkInterfaces,
  conexoesEFirewall,
  pirania,
]

export const fundamentos: Lesson[] = [
  f1Rede,
  f2Internet,
  f3Ip,
  f4Camadas,
  f5Wifi,
  f6Equipamentos,
  f7Subredes,
  f8Dns,
  f9Ipv6,
  f10Cabos,
].map((l) => ({ ...l, badge: 'Iniciante' }))

export function getLesson(id: string): Lesson | undefined {
  return [...lessons, ...fundamentos].find((l) => l.id === id)
}
