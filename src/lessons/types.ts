// Tipos que descrevem as lições e os diagramas animados do explorador.
import type { FirewallMode, PacketId, SourceId } from '../firewall'

export type NodeKind = 'phone' | 'node' | 'gateway' | 'internet' | 'server' | 'router' | 'computer'

export type LinkKind = 'wifi' | 'mesh-l2' | 'babel-l3' | 'uplink' | 'ethernet' | 'relation'

export type PacketKind =
  | 'dhcp-request'
  | 'dhcp-reply'
  | 'data'
  | 'roam'
  | 'route'
  | 'sync'

export interface NodeSpec {
  id: string
  x: number
  y: number
  label: string
  sub?: string
  kind: NodeKind
  /** destaca o nó (anel de "pulso") */
  emphasis?: boolean
  /** cor de destaque opcional (ex.: identificar a nuvem) */
  tint?: string
}

export interface LinkSpec {
  id: string
  from: string
  to: string
  kind: LinkKind
  /** rótulo opcional mostrado no meio do enlace */
  label?: string
  /** desenha como ondas de rádio; padrão: sim para wifi e mesh-l2 */
  radio?: boolean
  /** força o enlace a ficar "animado" (fluxo) mesmo sem pacote */
  flow?: boolean
}

export interface CloudSpec {
  id: string
  /** ids dos nós que pertencem a esta nuvem (caixa tracejada) */
  nodeIds: string[]
  label: string
}

export interface PacketSpec {
  id: string
  /** sequência de ids de nós que o pacote percorre */
  route: string[]
  kind: PacketKind
  /** rótulo curto mostrado ao lado do pacote */
  label?: string
  /** tempo (ms) para percorrer cada salto */
  hopMs?: number
  /** atraso inicial (ms) para dessincronizar pacotes */
  offsetMs?: number
  /** se true, o pacote dá a volta e recomeça */
  loop?: boolean
  /** cor opcional (hex) */
  color?: string
}

export interface DiagramSpec {
  nodes: NodeSpec[]
  links: LinkSpec[]
  packets: PacketSpec[]
  clouds?: CloudSpec[]
}

/** cena de ondas de rádio, desenhada em RadioScene.tsx */
export type RadioSceneId = 'propagacao' | 'caminho-do-sinal' | 'ponto-de-acesso' | 'faixas' | 'senha'

/** cena explicativa, desenhada em ConnectionScene.tsx (as da segunda linha, em BasicsScenes.tsx; as de cabos e fibra, em CableScenes.tsx) */
export type ConnectionSceneId =
  | 'envelope' | 'portas' | 'conversa' | 'acoes'
  | 'camadas' | 'mascara' | 'divisao'
  | 'cabos' | 'sinais' | 'par-trancado' | 'crimpagem' | 'rack'
  | 'fibra-por-dentro' | 'fibra-modos' | 'fibra-conectores'

/** simulador de regras de firewall; a primeira origem e o primeiro pacote já vêm escolhidos */
export interface FirewallSpec {
  sources: SourceId[]
  packets: PacketId[]
  mode?: FirewallMode
}

export interface LegendItem {
  swatch: string
  label: string
}

export interface AdvancedBlock {
  title: string
  paragraphs: string[]
}

export interface LessonStep {
  id: string
  title: string
  /** texto introdutório/básico (parágrafos) */
  basic: string[]
  /** aprofundamento técnico, opcional */
  advanced?: AdvancedBlock[]
  /** o passo mostra um destes: diagrama, cena de rádio, cena de conexão ou simulador de firewall */
  diagram?: DiagramSpec
  radio?: RadioSceneId
  connection?: ConnectionSceneId
  firewall?: FirewallSpec
  legend?: LegendItem[]
  /** terminal simulado embutido, opcional */
  terminal?: {
    chips?: string[]
    demo?: string[]
    intro?: string[]
  }
}

export interface Lesson {
  id: string
  order: number
  title: string
  subtitle: string
  blurb: string
  /** etiqueta (ex.: "Em breve", "Básico") */
  badge?: string
  available: boolean
  steps: LessonStep[]
}
