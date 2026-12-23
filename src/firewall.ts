// Modelo simplificado das regras de nftables que o Pirania cria no nó.
// Fonte: packages/pirania/files/usr/bin/captive-portal (libremesh/lime-packages).
// Ficaram de fora as regras de IPv6 e a de DNS no encaminhamento, que não mudam os casos mostrados.

export type SourceId = 'sem-voucher' | 'com-voucher' | 'irrestrito' | 'outro-no'
export type PacketId = 'http' | 'https' | 'dns' | 'dhcp' | 'portal' | 'jogo' | 'mensageiro'
export type FirewallMode = 'normal' | 'tranca'

export interface Source {
  label: string
  detail: string
  /** entra por wlan0-ap/wlan1-ap, as interfaces vigiadas */
  viaAp: boolean
  /** MAC no conjunto pirania-auth-macs */
  authorized: boolean
  /** MAC no conjunto pirania-unrestricted-macs */
  unrestricted?: boolean
}

export interface Packet {
  label: string
  detail: string
  proto: 'tcp' | 'udp'
  port: number
  /** destino em faixa privada (allowlist padrão) */
  local: boolean
  /** destino numa categoria liberada no Tranca Redes */
  category?: boolean
}

export const sources: Record<SourceId, Source> = {
  'sem-voucher': { label: 'Visitante sem voucher', detail: 'Wi-Fi do nó · MAC desconhecido', viaAp: true, authorized: false },
  'com-voucher': { label: 'Visitante com voucher', detail: 'Wi-Fi do nó · MAC autorizado', viaAp: true, authorized: true },
  irrestrito: { label: 'Voucher sem restrição', detail: 'Wi-Fi do nó · MAC irrestrito', viaAp: true, authorized: true, unrestricted: true },
  'outro-no': { label: 'Outro nó da mesh', detail: 'chega por wlan0-mesh', viaAp: false, authorized: false },
}

export const packets: Record<PacketId, Packet> = {
  http: { label: 'Site http://', detail: 'TCP 80 → internet', proto: 'tcp', port: 80, local: false },
  https: { label: 'Site https://', detail: 'TCP 443 → internet', proto: 'tcp', port: 443, local: false },
  dns: { label: 'DNS 8.8.8.8', detail: 'UDP 53 → internet', proto: 'udp', port: 53, local: false },
  dhcp: { label: 'Pedir um IP', detail: 'UDP 67 → DHCP', proto: 'udp', port: 67, local: false },
  portal: { label: 'Página do portal', detail: 'TCP 80 → 10.13.0.1', proto: 'tcp', port: 80, local: true },
  jogo: { label: 'Jogo online', detail: 'UDP 3074 → internet', proto: 'udp', port: 3074, local: false },
  mensageiro: { label: 'WhatsApp', detail: 'TCP 443 → categoria liberada', proto: 'tcp', port: 443, local: false, category: true },
}

export type Tone = 'ok' | 'redirect' | 'block' | 'next'

export interface Verdict {
  tone: Exclude<Tone, 'next'>
  title: string
  text: string
}

export interface Rule {
  id: string
  stage: 'marca' | 'chegada' | 'saida'
  /** a pergunta que a regra faz, em português */
  ask: string
  /** o que ela faz quando a resposta é sim */
  action: string
  tone: Tone
  nft: string
  /** comando parecido no ufw; ausente quando o ufw não tem equivalente direto */
  ufw?: string
  match: (s: Source, p: Packet) => boolean
  /** encerra a avaliação com este resultado */
  verdict?: Verdict
  /** pula para a etapa de saída */
  toForward?: boolean
}

export const stages: Record<Rule['stage'], { title: string; chain: string }> = {
  marca: { title: 'Porta de entrada', chain: 'bridge · prerouting' },
  chegada: { title: 'O pacote chegou', chain: 'inet · pirania_prerouting' },
  saida: { title: 'O pacote vai sair do nó', chain: 'inet · pirania_forward' },
}

const passes = (text: string): Verdict => ({ tone: 'ok', title: 'Passa', text })

const entry: Rule[] = [
  {
    id: 'marca',
    stage: 'marca',
    ask: 'Veio de fora do Wi-Fi dos clientes?',
    action: 'ignora',
    tone: 'ok',
    nft: 'iifname @pirania-catch-bridge-ifaces meta mark set 0x9124714',
    match: (s) => !s.viaAp,
    verdict: passes('O pacote não entrou por wlan0-ap nem wlan1-ap, então não recebe a marca e as regras do Pirania nem olham para ele.'),
  },
  {
    id: 'local',
    stage: 'chegada',
    ask: 'O destino é da rede local?',
    action: 'aceita',
    tone: 'ok',
    nft: 'ip daddr @pirania-allowlist-ipv4 accept',
    ufw: 'ufw route allow to 10.0.0.0/8',
    match: (_, p) => p.local,
    verdict: passes('A rede local é livre para todos. É por isso que a página do portal abre mesmo sem voucher.'),
  },
  {
    id: 'dhcp',
    stage: 'chegada',
    ask: 'É um pedido de IP (DHCP)?',
    action: 'aceita',
    tone: 'ok',
    nft: 'udp dport { 67, 68 } accept',
    ufw: 'ufw allow 67,68/udp',
    match: (_, p) => p.proto === 'udp' && (p.port === 67 || p.port === 68),
    verdict: passes('Sem IP, o aparelho nem conseguiria abrir o portal. Por isso o DHCP é sempre aceito.'),
  },
  {
    id: 'mac',
    stage: 'chegada',
    ask: 'O MAC está na lista de autorizados?',
    action: 'aceita',
    tone: 'ok',
    nft: 'ether saddr @pirania-auth-macs accept',
    match: (s) => s.authorized,
    toForward: true,
  },
  {
    id: 'http',
    stage: 'chegada',
    ask: 'É um site sem criptografia (TCP 80)?',
    action: 'desvia para :59080',
    tone: 'redirect',
    nft: 'tcp dport 80 redirect to :59080',
    match: (_, p) => p.proto === 'tcp' && p.port === 80,
    verdict: { tone: 'redirect', title: 'Vai para o portal', text: 'O próprio nó responde no lugar do site e manda o navegador para thisnode.info/portal.' },
  },
  {
    id: 'dns',
    stage: 'chegada',
    ask: 'É uma pergunta de DNS (UDP 53)?',
    action: 'desvia para :59053',
    tone: 'redirect',
    nft: 'udp dport 53 redirect to :59053',
    match: (_, p) => p.proto === 'udp' && p.port === 53,
    verdict: { tone: 'redirect', title: 'O nó responde o DNS', text: 'O DNS do Pirania conhece thisnode.info. Para nomes de fora da rede, devolve um endereço fictício (1.2.3.4).' },
  },
  {
    id: 'https',
    stage: 'chegada',
    ask: 'É um site com criptografia (TCP 443)?',
    action: 'segue para a saída',
    tone: 'next',
    nft: 'tcp dport 443 return',
    match: (_, p) => p.proto === 'tcp' && p.port === 443,
    toForward: true,
  },
  {
    id: 'resto',
    stage: 'chegada',
    ask: 'Chegou até aqui?',
    action: 'descarta',
    tone: 'block',
    nft: 'drop',
    ufw: 'ufw default deny routed',
    match: () => true,
    verdict: { tone: 'block', title: 'Bloqueado', text: 'Nenhuma regra anterior aceitou o pacote. Ele é descartado em silêncio, e o aplicativo fica esperando.' },
  },
]

const rejectHttps: Rule = {
  id: 'rejeita-https',
  stage: 'saida',
  ask: 'É HTTPS de um MAC não autorizado?',
  action: 'recusa',
  tone: 'block',
  nft: 'tcp dport 443 ether saddr != @pirania-auth-macs reject with tcp reset',
  ufw: 'ufw route reject proto tcp to any port 443',
  match: (s, p) => p.port === 443 && !s.authorized,
  verdict: { tone: 'block', title: 'Recusado', text: 'O nó encerra a conexão na hora. Ele não desvia para o portal porque não pode se passar por um site criptografado.' },
}

const forwardNormal: Rule[] = [
  {
    id: 'mac-saida',
    stage: 'saida',
    ask: 'O MAC está na lista de autorizados?',
    action: 'libera',
    tone: 'ok',
    nft: 'ether saddr @pirania-auth-macs return',
    match: (s) => s.authorized,
    verdict: passes('O MAC está na lista, então o pacote segue pela mesh até o gateway e a internet.'),
  },
  rejectHttps,
]

const forwardTranca: Rule[] = [
  {
    id: 'irrestrito',
    stage: 'saida',
    ask: 'O MAC tem voucher sem restrição?',
    action: 'libera',
    tone: 'ok',
    nft: 'ether saddr @pirania-unrestricted-macs return',
    match: (s) => !!s.unrestricted,
    verdict: passes('Vouchers sem restrição ignoram o Tranca Redes.'),
  },
  {
    id: 'categoria',
    stage: 'saida',
    ask: 'Autorizado e indo para uma categoria liberada?',
    action: 'libera',
    tone: 'ok',
    nft: 'ether saddr @pirania-auth-macs ip daddr @pirania-tranca-allowlist-ipv4 return',
    match: (s, p) => s.authorized && !!p.category,
    verdict: passes('O IP de destino está na lista da categoria, então continua acessível durante o horário.'),
  },
  {
    id: 'tranca',
    stage: 'saida',
    ask: 'Autorizado, mas indo para outro destino?',
    action: 'descarta',
    tone: 'block',
    nft: 'ether saddr @pirania-auth-macs drop',
    match: (s) => s.authorized,
    verdict: { tone: 'block', title: 'Bloqueado pelo horário', text: 'O voucher é válido, mas o Tranca Redes está ativo e este destino não está nas categorias liberadas.' },
  },
  rejectHttps,
]

export const rulesFor = (mode: FirewallMode): Rule[] => [
  ...entry,
  ...(mode === 'tranca' ? forwardTranca : forwardNormal),
]

export type Outcome = 'miss' | 'hit' | 'skipped'

export interface Trace {
  /** índices das regras avaliadas, em ordem */
  visited: number[]
  outcomes: Outcome[]
  verdict: Verdict
}

/** Percorre as regras de cima para baixo, como o nftables faz. */
export function trace(mode: FirewallMode, source: Source, packet: Packet): Trace {
  const rules = rulesFor(mode)
  const outcomes: Outcome[] = rules.map(() => 'skipped')
  const visited: number[] = []
  let i = 0
  while (i < rules.length) {
    const rule = rules[i]
    visited.push(i)
    if (!rule.match(source, packet)) {
      outcomes[i++] = 'miss'
      continue
    }
    outcomes[i] = 'hit'
    if (rule.verdict) return { visited, outcomes, verdict: rule.verdict }
    i = rules.findIndex((r) => r.stage === 'saida')
  }
  return { visited, outcomes, verdict: passes('Nenhuma regra barrou o pacote.') }
}
