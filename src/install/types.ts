// Tipos do assistente de instalação ("Instalar no meu roteador").

/**
 * Texto com marcação mínima: `código`, **destaque** e [rótulo](https://endereço).
 * O componente RichText desenha.
 */
export type Rich = string

export type Block =
  | { kind: 'text'; text: Rich }
  | { kind: 'steps'; items: Rich[] }
  | { kind: 'list'; items: Rich[] }
  | { kind: 'code'; lines: string[]; label: string }
  | { kind: 'warn'; text: Rich }
  | { kind: 'facts'; rows: [label: string, value: Rich][] }
  | { kind: 'simulator'; scene: SimulatorScene; files: SimulatorFiles }

/** qual firmware está no roteador na hora do treino */
export type SimulatorScene = 'fabrica' | 'openwrt'

/** arquivos oferecidos no treino; `other` é o de um modelo parecido */
export interface SimulatorFiles {
  factory: string
  sysupgrade: string
  other: { name: string; file: string }
}

export interface Check {
  /** guardado no navegador: não renomeie depois de publicado */
  id: string
  text: Rich
}

export interface Stage {
  id: string
  title: string
  /** uma frase: o que a pessoa terá ao fim desta etapa */
  goal: string
  blocks: Block[]
  /** só dá para seguir com todos marcados */
  checks: Check[]
}

export interface Trouble {
  id: string
  symptom: string
  blocks: Block[]
}

/** passo a passo completo de um aparelho */
export interface Guide {
  stages: Stage[]
  troubles: Trouble[]
}

export interface Device {
  id: string
  name: string
  /** versões de que esta ficha trata */
  versions: string
  /** o que é preciso para sair do firmware de fábrica; critérios em LEVELS (devices.ts) */
  difficulty: 'facil' | 'media' | 'dificil'
  /** por que está nesse nível, em uma ou duas frases */
  why: string
  memory: string
  /** geração e faixas, para a tabela comparativa */
  wifi: string
  /** em que situação ele rende mais, em poucas palavras */
  bestFor: string
  /** outros nomes que aparecem na etiqueta ou na caixa, para a busca */
  aliases?: string
  summary: string
  /** o que saber antes de comprar ou de tentar, quando ainda não há passo a passo */
  notes: Rich[]
  /** alguém já seguiu o passo a passo num aparelho real? */
  tested: boolean
  guide?: Guide
}
