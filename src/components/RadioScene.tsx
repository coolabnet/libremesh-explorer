import type { ReactNode } from 'react'
import type { RadioSceneId } from '../lessons/types'
import { DiagramNode, useNow } from './NetworkDiagram'

const WIFI = 'var(--c-wifi)'
const REPLY = 'var(--c-data)'
/** começa com as ondas já espalhadas, em vez de uma tela vazia */
const HEAD_START = 6000

// ---------------------------------------------------------------- peças

/** cristas circulares que se afastam da antena e perdem força com a distância */
function Rings({
  x,
  y,
  t,
  reach,
  color = WIFI,
  strength = 1,
  burst = Infinity,
}: {
  x: number
  y: number
  /** ms desde o começo da transmissão */
  t: number
  reach: number
  color?: string
  strength?: number
  /** duração da transmissão (ms) */
  burst?: number
}) {
  const speed = 0.13
  const period = 300
  const rings = []
  const oldest = Math.max(0, Math.ceil((t - reach / speed) / period))
  for (let k = oldest; k * period <= t && k * period < burst; k++) {
    const r = (t - k * period) * speed
    const fade = 1 - r / reach
    rings.push(
      <circle
        key={k}
        cx={x}
        cy={y}
        r={r}
        style={{ stroke: color }}
        strokeWidth={1.2 + 2.6 * fade}
        opacity={Math.max(0, strength * fade)}
      />,
    )
  }
  return <g fill="none">{rings}</g>
}

/** barrinhas de sinal, de 0 a 4 */
function Bars({ x, y, level, text }: { x: number; y: number; level: number; text: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {[0, 1, 2, 3].map((i) => (
        <rect
          key={i}
          x={-19 + i * 10}
          y={-7 - i * 5}
          width={7}
          height={7 + i * 5}
          rx={1.5}
          className={i < level ? 'signal-bar signal-on' : 'signal-bar'}
        />
      ))}
      <text y={17} className="scene-note" textAnchor="middle">
        {text}
      </text>
    </g>
  )
}

function Wall({ x, y, h }: { x: number; y: number; h: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect width={26} height={h} className="wall" />
      <rect width={26} height={h} fill="url(#bricks)" />
      <text x={36} y={Math.max(16, 34 - y)} className="scene-note">
        parede
      </text>
    </g>
  )
}

function Caption({ children }: { children: string }) {
  const w = children.length * 8.4 + 44
  return (
    <g transform="translate(500, 596)">
      <rect x={-w / 2} y={-19} width={w} height={38} rx={19} className="scene-caption" />
      <text y={5} className="node-label" textAnchor="middle">
        {children}
      </text>
    </g>
  )
}

function Bubble({ x, y, text, tone }: { x: number; y: number; text: string; tone: 'ok' | 'bad' }) {
  const w = text.length * 9 + 28
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-w / 2} y={-17} width={w} height={34} rx={10} className={`bubble bubble-${tone}`} />
      <text y={5} className="bubble-text" textAnchor="middle">
        {text}
      </text>
    </g>
  )
}

// ---------------------------------------------------------------- cenas

function Propagation({ now }: { now: number }) {
  const ap = { x: 340, y: 300 }
  const wall = 640
  const rings = (strength: number) => (
    <Rings x={ap.x} y={ap.y} t={now + HEAD_START} reach={680} strength={strength} />
  )
  return (
    <>
      <clipPath id="before-wall">
        <rect width={wall} height={640} />
      </clipPath>
      <clipPath id="after-wall">
        <rect x={wall + 26} width={1000 - wall - 26} height={640} />
      </clipPath>
      <g clipPath="url(#before-wall)">{rings(0.95)}</g>
      <g clipPath="url(#after-wall)">{rings(0.5)}</g>
      <Wall x={wall} y={0} h={640} />
      <DiagramNode node={{ id: 'ap', ...ap, kind: 'node', label: 'Ponto de acesso' }} />
      <DiagramNode node={{ id: 'phone', x: 170, y: 190, kind: 'phone', label: 'Celular' }} />
      <Bars x={170} y={150} level={4} text="" />
      <DiagramNode node={{ id: 'note', x: 510, y: 430, kind: 'computer', label: 'Notebook' }} />
      <Bars x={510} y={390} level={3} text="" />
      <DiagramNode node={{ id: 'far', x: 850, y: 300, kind: 'phone', label: 'Outro cômodo' }} />
      <Bars x={850} y={260} level={1} text="" />
      <Caption>Cada anel é uma crista da onda: longe ou atrás da parede, chega mais fraca</Caption>
    </>
  )
}

function AccessPoint({ now }: { now: number }) {
  const ap = { x: 500, y: 290 }
  const clients = [
    { id: 'phone', x: 190, y: 160, kind: 'phone' as const, label: 'Celular', says: 'O celular transmite, e o AP recebe' },
    { id: 'note', x: 800, y: 200, kind: 'computer' as const, label: 'Notebook', says: 'Agora é a vez do notebook' },
    { id: 'tablet', x: 260, y: 460, kind: 'phone' as const, label: 'Tablet', says: 'Agora é a vez do tablet' },
  ]
  // o ar é compartilhado: um transmite de cada vez, e o AP anuncia a rede entre eles
  const TURN = 4600
  const clock = now + 1500
  const turn = Math.floor(clock / TURN) % (clients.length * 2)
  const t = clock % TURN
  const client = turn % 2 === 1 ? clients[(turn - 1) / 2] : null
  const sender = client ?? ap
  return (
    <>
      <Rings
        key={turn}
        x={sender.x}
        y={sender.y}
        t={t}
        reach={430}
        burst={1300}
        color={client ? REPLY : WIFI}
      />
      <DiagramNode node={{ id: 'ap', ...ap, kind: 'node', label: 'AP', sub: 'rede “RedeLivre”' }} />
      {clients.map((c) => (
        <DiagramNode key={c.id} node={c} />
      ))}
      <Caption>{client ? client.says : 'O AP anuncia para todos: “RedeLivre” está aqui'}</Caption>
    </>
  )
}

/** senoide que anda para a direita; a altura cai com a distância e na parede */
function sinePath(y: number, wavelength: number, now: number, drop: number, afterWall: number) {
  let d = ''
  for (let x = 150; x <= 812; x += 3) {
    const travelled = (x - 150) / 662
    const amp = 46 * (1 - drop * travelled) * (x > 513 ? afterWall : 1)
    const py = y - amp * Math.sin(((x - now * 0.09) / wavelength) * 2 * Math.PI)
    d += `${d ? 'L' : 'M'} ${x} ${py.toFixed(1)} `
  }
  return d
}

function Bands({ now }: { now: number }) {
  const rows = [
    { y: 170, name: '2,4 GHz', size: 12, wave: 106, drop: 0.25, after: 0.7, level: 3, note: 'chega melhor', color: WIFI },
    { y: 410, name: '5 GHz', size: 6, wave: 51, drop: 0.45, after: 0.3, level: 1, note: 'chega fraco', color: 'var(--c-l3)' },
  ]
  return (
    <>
      {rows.map((r) => {
        // a régua fica parada, abaixo da onda, e mede exatamente um comprimento
        const x0 = 240
        const ry = r.y + 68
        return (
          <g key={r.name}>
            <line x1={150} y1={r.y} x2={812} y2={r.y} className="scene-axis" />
            <path
              d={sinePath(r.y, r.wave, now, r.drop, r.after)}
              className="sine"
              style={{ stroke: r.color }}
            />
            <path
              d={`M ${x0} ${ry - 6} v 12 M ${x0} ${ry} h ${r.wave} M ${x0 + r.wave} ${ry - 6} v 12`}
              className="ruler"
            />
            <text x={x0 + r.wave + 14} y={ry + 5} className="scene-note">
              {`uma onda ≈ ${r.size} cm`}
            </text>
            <DiagramNode node={{ id: 'ap', x: 110, y: r.y, kind: 'node', label: r.name }} />
            <DiagramNode node={{ id: 'cl', x: 860, y: r.y, kind: 'phone', label: 'Celular' }} />
            <Bars x={860} y={r.y - 52} level={r.level} text="" />
            <text x={860} y={r.y + 58} className="scene-note" textAnchor="middle">
              {r.note}
            </text>
          </g>
        )
      })}
      <Wall x={500} y={70} h={450} />
      <Caption>Mesma distância e mesma parede: o 5 GHz perde mais força</Caption>
    </>
  )
}

const SCRAMBLED = ['x9#fQ2', 'k@7Lz!', '%tR4w&']

function Password({ now }: { now: number }) {
  const phone = { x: 220, y: 270 }
  const CYCLE = 6400
  const clock = now + 3200
  const t = clock % CYCLE
  // a onda leva cerca de 3 s para alcançar os dois ouvintes
  const heard = t > 3100
  const noise = SCRAMBLED[Math.floor(clock / CYCLE) % SCRAMBLED.length]
  return (
    <>
      <Rings x={phone.x} y={phone.y} t={t} reach={720} burst={1500} />
      <DiagramNode
        node={{ id: 'phone', ...phone, kind: 'phone', label: 'Celular', sub: 'tem a senha' }}
      />
      <DiagramNode
        node={{ id: 'ap', x: 610, y: 150, kind: 'node', label: 'AP', sub: 'tem a senha' }}
      />
      <DiagramNode
        node={{ id: 'spy', x: 590, y: 430, kind: 'computer', label: 'Curioso', sub: 'sem a senha' }}
      />
      <Bubble x={220} y={210} text="oi, tudo bem?" tone="ok" />
      {heard && <Bubble x={740} y={150} text="oi, tudo bem?" tone="ok" />}
      {heard && <Bubble x={690} y={430} text={noise} tone="bad" />}
      <Caption>A onda chega aos dois, mas só quem tem a senha entende</Caption>
    </>
  )
}

// o caminho do sinal: a letra "A" vira bits, vira onda e volta a ser "A"
const BITS = '01000001' // "A" em ASCII

/** onda alta = 1, onda baixa = 0; o ruído deforma o contorno */
function modulated(now: number, height: number, noise: number) {
  let d = ''
  for (let x = 0; x <= 136; x += 1) {
    const bit = BITS[Math.min(7, Math.floor(x / 17))]
    const wave = (bit === '1' ? 1 : 0.3) * Math.sin(((x - now * 0.02) / 8.5) * 2 * Math.PI)
    const hiss = noise * (Math.sin(x * 2.3 + now * 0.011) + Math.sin(x * 3.7 - now * 0.017))
    d += `${d ? 'L' : 'M'} ${x - 68} ${(-height * (wave + hiss)).toFixed(1)} `
  }
  return d
}

type Signal = 'text' | 'bits' | 'wave' | 'strong' | 'noisy'

const COLUMNS = [130, 350, 570, 790]
const TX_Y = 145
const RX_Y = 440
const CHANNEL = 4

const CHAIN: { x: number; y: number; title: string; note: string; signal: Signal; stage: number; says: string }[] = [
  { x: COLUMNS[0], y: TX_Y, stage: 0, title: 'Mensagem', note: 'a letra A', signal: 'text', says: '1. Alguém digita a letra A no celular' },
  { x: COLUMNS[1], y: TX_Y, stage: 1, title: 'Codificador', note: 'letra → bits', signal: 'bits', says: '2. O codificador transforma a letra em bits' },
  { x: COLUMNS[2], y: TX_Y, stage: 2, title: 'Modulador', note: 'bits → onda', signal: 'wave', says: '3. O modulador grava os bits na onda: alta é 1, baixa é 0' },
  { x: COLUMNS[3], y: TX_Y, stage: 3, title: 'Amplificador', note: 'dá força à onda', signal: 'strong', says: '4. O amplificador dá força, e a antena lança a onda no ar' },
  { x: COLUMNS[3], y: RX_Y, stage: 5, title: 'Amplificador', note: 'reforça o que chegou', signal: 'noisy', says: '6. A antena capta a onda fraca, e o receptor a reforça' },
  { x: COLUMNS[2], y: RX_Y, stage: 6, title: 'Demodulador', note: 'onda → bits', signal: 'bits', says: '7. O demodulador lê a onda e recupera os bits' },
  { x: COLUMNS[1], y: RX_Y, stage: 7, title: 'Decodificador', note: 'corrige e traduz', signal: 'text', says: '8. O decodificador corrige erros e traduz os bits' },
  { x: COLUMNS[0], y: RX_Y, stage: 8, title: 'Mensagem', note: 'chegou igual', signal: 'text', says: '9. A letra A chega igual do outro lado' },
]

function SignalArt({ signal, now }: { signal: Signal; now: number }) {
  if (signal === 'text' || signal === 'bits') {
    return (
      <text y={8} className={signal === 'text' ? 'chain-letter' : 'chain-bits'} textAnchor="middle">
        {signal === 'text' ? 'A' : BITS}
      </text>
    )
  }
  const height = signal === 'wave' ? 12 : 22
  return <path d={modulated(now, height, signal === 'noisy' ? 0.14 : 0)} className="chain-wave" />
}

function SignalPath({ now }: { now: number }) {
  const stage = Math.floor(now / 2800) % 9
  const says = CHAIN.find((b) => b.stage === stage)?.says ?? '5. No ar, a onda enfraquece e se mistura com ruído'
  const ax = 945
  const arrow = (stageAfter: number, x: number, y: number, dir: 1 | -1) => (
    <path
      key={stageAfter}
      d={`M ${x} ${y} h ${44 * dir} m ${-9 * dir} -6 l ${9 * dir} 6 l ${-9 * dir} 6`}
      className={stage >= stageAfter ? 'chain-arrow chain-arrow-on' : 'chain-arrow'}
    />
  )
  const fronts = []
  const top = TX_Y + 26
  const bottom = RX_Y - 72
  for (let s = (now * 0.045) % 20; s < bottom - top; s += 20) {
    const t = s / (bottom - top)
    const w = 12 + 28 * t
    fronts.push(
      <path
        key={Math.floor(s / 20)}
        d={`M ${ax - w} ${top + s - w * 0.3} Q ${ax} ${top + s + w * 0.45} ${ax + w} ${top + s - w * 0.3}`}
        opacity={Math.min(1, s / 14, (bottom - top - s) / 14) * (1 - 0.6 * t)}
      />,
    )
  }
  return (
    <>
      {[
        { y: TX_Y, label: 'TRANSMISSOR (celular)' },
        { y: RX_Y, label: 'RECEPTOR (ponto de acesso)' },
      ].map((f) => (
        <g key={f.y}>
          <rect x={26} y={f.y - 76} width={866} height={152} rx={20} className="chain-frame" />
          <text x={40} y={f.y - 88} className="chain-frame-label">
            {f.label}
          </text>
          <path
            d={`M 875 ${f.y} H ${ax} V ${f.y - 34} M ${ax - 13} ${f.y - 50} L ${ax} ${f.y - 34} L ${ax + 13} ${f.y - 50}`}
            className="chain-antenna"
          />
        </g>
      ))}
      <g className="radio-link" style={{ stroke: WIFI }}>
        {fronts}
      </g>
      <text x={870} y={284} className={stage === CHANNEL ? 'chain-title chain-title-on' : 'chain-title'} textAnchor="end">
        Canal: o ar
      </text>
      <text x={660} y={312} className="scene-note" textAnchor="end">
        ruído e interferência
      </text>
      <path
        d={`M 674 307 ${Array.from({ length: 23 }, (_, i) => `l 8 ${(i % 2 ? -1 : 1) * (6 + 5 * Math.sin(i * 2.1 + now * 0.008))}`).join(' ')}`}
        className="chain-noise"
      />
      {arrow(1, 218, TX_Y, 1)}
      {arrow(2, 438, TX_Y, 1)}
      {arrow(3, 658, TX_Y, 1)}
      {arrow(6, 702, RX_Y, -1)}
      {arrow(7, 482, RX_Y, -1)}
      {arrow(8, 262, RX_Y, -1)}
      {CHAIN.map((b) => (
        <g key={b.stage} transform={`translate(${b.x}, ${b.y})`}>
          <rect
            x={-85}
            y={-60}
            width={170}
            height={120}
            rx={12}
            className={b.stage === stage ? 'chain-block chain-block-on' : 'chain-block'}
          />
          <text y={-36} className="chain-title" textAnchor="middle">
            {b.title}
          </text>
          <SignalArt signal={b.signal} now={now} />
          <text y={46} className="scene-note" textAnchor="middle">
            {b.note}
          </text>
        </g>
      ))}
      <Caption>{says}</Caption>
    </>
  )
}

const SCENES: Record<RadioSceneId, { label: string; draw: (p: { now: number }) => ReactNode }> = {
  propagacao: {
    label: 'Ondas circulares saem do ponto de acesso e enfraquecem com a distância e ao cruzar a parede',
    draw: Propagation,
  },
  'caminho-do-sinal': {
    label:
      'Mensagem, codificador, modulador e amplificador no transmissor; o ar com ruído; amplificador, demodulador, decodificador e mensagem no receptor',
    draw: SignalPath,
  },
  'ponto-de-acesso': {
    label: 'O ponto de acesso anuncia a rede e cada aparelho transmite na sua vez',
    draw: AccessPoint,
  },
  faixas: {
    label: 'A onda de 2,4 GHz é mais comprida e atravessa a parede com mais força que a de 5 GHz',
    draw: Bands,
  },
  senha: {
    label: 'A onda do celular chega ao ponto de acesso e a um curioso, que só vê dados embaralhados',
    draw: Password,
  },
}

export default function RadioScene({ scene, playing }: { scene: RadioSceneId; playing: boolean }) {
  const now = useNow(playing)
  const { label, draw: Scene } = SCENES[scene]
  return (
    <svg viewBox="0 0 1000 640" className="diagram" role="img" aria-label={label}>
      <defs>
        <pattern id="bricks" width="26" height="24" patternUnits="userSpaceOnUse">
          <path d="M 0 0 H 26 M 0 12 H 26 M 13 0 V 12 M 4 12 V 24" className="brick-lines" />
        </pattern>
      </defs>
      <rect width="1000" height="640" className="diagram-bg" />
      <Scene now={now} />
    </svg>
  )
}
