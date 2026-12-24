import type { ReactNode } from 'react'
import type { ConnectionSceneId } from '../lessons/types'
import { Mask, Split, Wrapping } from './BasicsScenes'
import { Cables, Crimping, FiberInside, FiberPlugs, Modes, Rack, Signals, TwistedPair } from './CableScenes'
import { useNow } from './NetworkDiagram'
import { Caption, H, W } from './SceneCaption'

// ---------------------------------------------------------------- o envelope do pacote

const FIELDS = [
  { label: 'De (IP e porta)', value: '10.13.0.50 : 51514', says: 'O IP diz qual aparelho; a porta, qual programa' },
  { label: 'Para (IP e porta)', value: '203.0.113.10 : 443', says: 'A porta 443 é a dos sites com HTTPS' },
  { label: 'Protocolo', value: 'TCP', says: 'TCP confirma a entrega; UDP envia sem confirmar' },
  { label: 'MAC de origem', value: '00:11:22:33:44:55', says: 'O MAC identifica a placa de rede do aparelho' },
  { label: 'Conteúdo', value: '🔒 cifrado', says: 'O firewall decide pelo envelope, não pela carta' },
]

function Envelope({ now }: { now: number }) {
  const active = Math.floor(now / 3000) % FIELDS.length
  return (
    <>
      <text x={40} y={46} className="conn-title">
        Um pacote, visto pelo firewall
      </text>
      {FIELDS.map((f, i) => (
        <g key={f.label} transform={`translate(40, ${66 + i * 70})`}>
          <rect width={520} height={60} rx={10} className={i === active ? 'conn-box conn-box-on' : 'conn-box'} />
          <text x={18} y={36} className="conn-label">
            {f.label}
          </text>
          <text x={502} y={37} className="conn-code" textAnchor="end">
            {f.value}
          </text>
        </g>
      ))}
      <Caption>{FIELDS[active].says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- portas do servidor

const DOORS = [
  { port: '22', name: 'SSH', open: true, says: 'Porta 22: administrar o aparelho a distância' },
  { port: '53', name: 'DNS', open: true, says: 'Porta 53: traduzir nomes em endereços IP' },
  { port: '80', name: 'HTTP', open: true, says: 'Porta 80: site sem criptografia' },
  { port: '443', name: 'HTTPS', open: true, says: 'Porta 443: site com criptografia' },
  { port: '3306', name: 'ninguém', open: false, says: 'Porta 3306: nenhum programa atende aqui' },
]

function Doors({ now }: { now: number }) {
  const TURN = 2800
  const active = Math.floor(now / TURN) % DOORS.length
  const t = Math.min(1, (now % TURN) / 1500)
  const doorY = (i: number) => 74 + i * 72
  const target = doorY(active) + 26
  return (
    <>
      <text x={60} y={214} className="conn-title" textAnchor="middle">
        Cliente
      </text>
      <circle cx={60} cy={250} r={20} className="conn-box" />
      <rect x={300} y={56} width={270} height={368} rx={16} className="conn-frame" />
      <text x={435} y={42} className="conn-title" textAnchor="middle">
        Um servidor, um só IP
      </text>
      {DOORS.map((d, i) => (
        <g key={d.port} transform={`translate(318, ${doorY(i)})`}>
          <rect
            width={234}
            height={54}
            rx={8}
            className={i === active ? `conn-box ${d.open ? 'conn-box-on' : 'conn-box-bad'}` : 'conn-box'}
          />
          <text x={16} y={34} className="conn-code">
            {d.port}
          </text>
          <text x={218} y={34} className="conn-label" textAnchor="end">
            {d.name}
          </text>
        </g>
      ))}
      <line x1={82} y1={250} x2={312} y2={target} className="conn-line" />
      <circle cx={82 + 230 * t} cy={250 + (target - 250) * t} r={9} className={DOORS[active].open ? 'conn-dot' : 'conn-dot conn-dot-bad'} />
      <Caption>{DOORS[active].says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- conversa TCP

const TALK = [
  { text: 'SYN: “posso falar?”', right: true, says: '1. O cliente pede para abrir a conexão' },
  { text: 'SYN-ACK: “pode, e você?”', right: false, says: '2. O site aceita e confirma' },
  { text: 'ACK: “combinado”', right: true, says: '3. Pronto: a conexão está aberta' },
  { text: 'pedido da página', right: true, says: '4. Só agora os dados começam a passar' },
  { text: 'página', right: false, says: '5. A resposta volta pela mesma conexão' },
]

function Handshake({ now }: { now: number }) {
  const TURN = 2000
  const clock = now % (TURN * (TALK.length + 1))
  const step = Math.min(TALK.length - 1, Math.floor(clock / TURN))
  const left = 100
  const right = 500
  return (
    <>
      {[
        { x: left, label: 'Celular' },
        { x: right, label: 'Site' },
      ].map((s) => (
        <g key={s.label}>
          <text x={s.x} y={42} className="conn-title" textAnchor="middle">
            {s.label}
          </text>
          <line x1={s.x} y1={56} x2={s.x} y2={416} className="conn-life" />
        </g>
      ))}
      {TALK.slice(0, step + 1).map((m, i) => {
        const t = Math.min(1, (clock - i * TURN) / 1100)
        const from = m.right ? left : right
        const to = m.right ? right : left
        const y = 92 + i * 66
        const x = from + (to - from) * t
        const y2 = y + 22 * t
        return (
          <g key={m.text}>
            <line x1={from} y1={y} x2={x} y2={y2} className={i < 3 ? 'conn-line conn-line-on' : 'conn-line conn-line-data'} />
            <circle cx={x} cy={y2} r={7} className="conn-dot" />
            <text x={W / 2} y={y - 6} className="conn-label" textAnchor="middle">
              {m.text}
            </text>
          </g>
        )
      })}
      <Caption>{TALK[step].says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- o que a regra pode fazer

const ACTIONS = [
  { name: 'accept', title: 'aceita', result: 'o pacote segue', says: 'accept: o pacote passa' },
  { name: 'drop', title: 'descarta', result: 'silêncio: fica esperando', says: 'drop: some sem aviso, e o aplicativo espera' },
  { name: 'reject', title: 'recusa', result: 'erro aparece na hora', says: 'reject: some, mas quem enviou é avisado' },
  { name: 'redirect', title: 'desvia', result: 'outra porta responde', says: 'redirect: vai para outra porta do próprio nó' },
]

function Actions({ now }: { now: number }) {
  const TURN = 3200
  const active = Math.floor(now / TURN) % ACTIONS.length
  const t = Math.min(1, (now % TURN) / 2200)
  const wall = 150
  return (
    <>
      {ACTIONS.map((a, i) => {
        const y = 66 + i * 98
        const on = i === active
        // metade do tempo até o firewall, metade para o destino que a regra escolheu
        const reach = Math.min(1, t * 2)
        const after = Math.max(0, t * 2 - 1)
        let x = 36 + (wall - 46) * reach
        let dy = 0
        let opacity = 1
        if (a.name === 'accept') x += 150 * after
        if (a.name === 'drop') opacity = 1 - after
        if (a.name === 'reject') x -= (wall - 46) * after
        if (a.name === 'redirect') {
          x += 150 * after
          dy = 26 * after
        }
        return (
          <g key={a.name} opacity={on ? 1 : 0.5}>
            <line x1={36} y1={y} x2={wall - 10} y2={y} className="conn-line" />
            {a.name === 'accept' && <line x1={wall + 10} y1={y} x2={300} y2={y} className="conn-line" />}
            {a.name === 'redirect' && <line x1={wall - 10} y1={y} x2={300} y2={y + 26} className="conn-line" />}
            <rect x={wall - 9} y={y - 36} width={18} height={72} rx={4} className="conn-wall" />
            <text x={316} y={y - 6} className="conn-title">
              {a.name} <tspan className="conn-label">({a.title})</tspan>
            </text>
            <text x={316} y={y + 18} className="conn-label">
              {a.result}
            </text>
            {on && (
              <circle
                cx={x}
                cy={y + dy}
                r={9}
                opacity={opacity}
                className={a.name === 'reject' && after > 0 ? 'conn-dot conn-dot-bad' : 'conn-dot'}
              />
            )}
          </g>
        )
      })}
      <Caption>{ACTIONS[active].says}</Caption>
    </>
  )
}

const SCENES: Record<ConnectionSceneId, { label: string; /** instante que melhor resume a cena parada */ still: number; draw: (p: { now: number }) => ReactNode }> = {
  envelope: {
    label: 'O pacote traz IP e porta de origem e destino, protocolo, MAC e conteúdo cifrado',
    still: 0,
    draw: Envelope,
  },
  portas: {
    label: 'Um servidor com um só IP atende em portas diferentes: 22, 53, 80 e 443',
    still: 3 * 2800 + 1500,
    draw: Doors,
  },
  conversa: {
    label: 'O celular e o site trocam SYN, SYN-ACK e ACK antes de enviar dados',
    still: 11600,
    draw: Handshake,
  },
  acoes: {
    label: 'Quatro destinos do pacote no firewall: aceitar, descartar, recusar e desviar',
    still: 2200,
    draw: Actions,
  },
  camadas: {
    label: 'Cada camada embrulha a mensagem com seus dados: portas, IPs e MACs; quem recebe desembrulha',
    still: 3 * 2600,
    draw: Wrapping,
  },
  mascara: {
    label: 'O IP 192.168.1.10 em bits: com /24, os 24 primeiros são da rede e os 8 últimos são do host',
    still: 0,
    draw: Mask,
  },
  divisao: {
    label: 'Uma rede /24 dividida em duas /25 ou quatro /26; os aparelhos .10 e .150 ficam em redes diferentes',
    still: 3600,
    draw: Split,
  },
  cabos: {
    label: 'Ordem das cores dos 8 fios: igual nas duas pontas no cabo direto, com laranja e verde trocados no cruzado',
    still: 6000 + 1200,
    draw: Cables,
  },
  sinais: {
    label: 'Os mesmos bits viram degraus de tensão no cobre, pulsos de luz na fibra e ondas no Wi-Fi',
    still: 0,
    draw: Signals,
  },
  'par-trancado': {
    label: 'Cabo de rede aberto: capa, quatro pares trançados e conector RJ45 com oito contatos',
    still: 3000,
    draw: TwistedPair,
  },
  crimpagem: {
    label: 'Quatro etapas da crimpagem: decapar, ordenar os fios, encaixar no conector e apertar com o alicate',
    still: 3400 + 2000,
    draw: Crimping,
  },
  rack: {
    label: 'O cabo vai do computador à tomada, da tomada ao patch panel e do patch panel ao switch, no rack',
    still: 3200 + 1600,
    draw: Rack,
  },
  'fibra-por-dentro': {
    label: 'Fibra óptica em camadas: capa, aramida, revestimento, casca e núcleo, por onde passa a luz',
    still: 4 * 2800,
    draw: FiberInside,
  },
  'fibra-modos': {
    label: 'Na fibra multimodo a luz segue vários caminhos e o pulso se espalha; na monomodo segue um só e chega nítido',
    still: 1100,
    draw: Modes,
  },
  'fibra-conectores': {
    label: 'Conectores SC, LC e ST; ponta UPC, azul e reta, e ponta APC, verde e inclinada',
    still: 4 * 3000 + 300,
    draw: FiberPlugs,
  },
}

export default function ConnectionScene({
  scene,
  playing,
  narrow,
}: {
  scene: ConnectionSceneId
  playing: boolean
  narrow: boolean
}) {
  const { label, still, draw: Scene } = SCENES[scene]
  const now = useNow(playing, still)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={narrow ? 'diagram diagram-narrow' : 'diagram'} role="img" aria-label={label}>
      <rect width={W} height={H} className="diagram-bg" />
      <Scene now={now} />
    </svg>
  )
}
