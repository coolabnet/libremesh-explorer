import type { ReactNode } from 'react'
import type { RadioSceneId } from '../lessons/types'
import { wrap } from '../diagram-layout'
import { DiagramNode, useNow } from './NetworkDiagram'

interface SceneProps {
  now: number
  /** tela estreita: desenho em pé, com 420 de largura */
  narrow: boolean
}

const NARROW_W = 420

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

function Caption({ children, narrowAt }: { children: string; /** altura da legenda na tela estreita */ narrowAt?: number }) {
  if (narrowAt) {
    return (
      <text className="node-label" textAnchor="middle">
        {wrap(children, 42).map((line, i) => (
          <tspan key={i} x={NARROW_W / 2} y={narrowAt + i * 20}>
            {line}
          </tspan>
        ))}
      </text>
    )
  }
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

function Propagation({ now, narrow }: SceneProps) {
  const ap = narrow ? { x: 140, y: 270 } : { x: 340, y: 300 }
  const phone = narrow ? { x: 70, y: 110 } : { x: 170, y: 190 }
  const note = narrow ? { x: 200, y: 420 } : { x: 510, y: 430 }
  const far = narrow ? { x: 350, y: 270 } : { x: 850, y: 300 }
  const wall = narrow ? 262 : 640
  const rings = (strength: number) => (
    <Rings x={ap.x} y={ap.y} t={now + HEAD_START} reach={narrow ? 400 : 680} strength={strength} />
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
      <Wall x={wall} y={0} h={narrow ? 520 : 640} />
      {narrow && <rect y={520} width={NARROW_W} height={80} className="diagram-bg" />}
      <DiagramNode node={{ id: 'ap', ...ap, kind: 'node', label: 'Ponto de acesso' }} />
      <DiagramNode node={{ id: 'phone', ...phone, kind: 'phone', label: 'Celular' }} />
      <Bars x={phone.x} y={phone.y - 40} level={4} text="" />
      <DiagramNode node={{ id: 'note', ...note, kind: 'computer', label: 'Notebook' }} />
      <Bars x={note.x} y={note.y - 40} level={3} text="" />
      <DiagramNode node={{ id: 'far', ...far, kind: 'phone', label: 'Outro cômodo' }} />
      <Bars x={far.x} y={far.y - 40} level={1} text="" />
      <Caption narrowAt={narrow ? 552 : undefined}>
        Cada anel é uma crista da onda: longe ou atrás da parede, chega mais fraca</Caption>
    </>
  )
}

function AccessPoint({ now, narrow }: SceneProps) {
  const ap = narrow ? { x: 210, y: 265 } : { x: 500, y: 290 }
  const clients = [
    { id: 'phone', ...(narrow ? { x: 75, y: 90 } : { x: 190, y: 160 }), kind: 'phone' as const, label: 'Celular', says: 'O celular transmite, e o AP recebe' },
    { id: 'note', ...(narrow ? { x: 345, y: 140 } : { x: 800, y: 200 }), kind: 'computer' as const, label: 'Notebook', says: 'Agora é a vez do notebook' },
    { id: 'tablet', ...(narrow ? { x: 100, y: 430 } : { x: 260, y: 460 }), kind: 'phone' as const, label: 'Tablet', says: 'Agora é a vez do tablet' },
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
      <Caption narrowAt={narrow ? 552 : undefined}>{client ? client.says : 'O AP anuncia para todos: “RedeLivre” está aqui'}</Caption>
    </>
  )
}

/** senoide que anda para a direita; a altura cai com a distância e na parede */
function sinePath(
  y: number,
  wavelength: number,
  now: number,
  drop: number,
  afterWall: number,
  { from, to, wall, height }: { from: number; to: number; wall: number; height: number },
) {
  let d = ''
  for (let x = from; x <= to; x += 2) {
    const travelled = (x - from) / (to - from)
    const amp = height * (1 - drop * travelled) * (x > wall + 13 ? afterWall : 1)
    const py = y - amp * Math.sin(((x - now * 0.09) / wavelength) * 2 * Math.PI)
    d += `${d ? 'L' : 'M'} ${x} ${py.toFixed(1)} `
  }
  return d
}

function Bands({ now, narrow }: SceneProps) {
  const box = narrow ? { from: 78, to: 336, wall: 200, height: 40 } : { from: 150, to: 812, wall: 500, height: 46 }
  const ends = narrow ? { ap: 42, client: 374 } : { ap: 110, client: 860 }
  const rows = [
    { y: narrow ? 120 : 170, name: '2,4 GHz', size: 12, wave: narrow ? 62 : 106, drop: 0.25, after: 0.7, level: 3, note: 'chega melhor', color: WIFI },
    { y: narrow ? 360 : 410, name: '5 GHz', size: 6, wave: narrow ? 30 : 51, drop: 0.45, after: 0.3, level: 1, note: 'chega fraco', color: 'var(--c-l3)' },
  ]
  return (
    <>
      {rows.map((r) => {
        // a régua fica parada, abaixo da onda, e mede exatamente um comprimento
        const x0 = narrow ? 90 : 240
        const ry = r.y + (narrow ? 96 : 68)
        return (
          <g key={r.name}>
            <line x1={box.from} y1={r.y} x2={box.to} y2={r.y} className="scene-axis" />
            <path
              d={sinePath(r.y, r.wave, now, r.drop, r.after, box)}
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
            <DiagramNode node={{ id: 'ap', x: ends.ap, y: r.y, kind: 'node', label: r.name }} />
            <DiagramNode node={{ id: 'cl', x: ends.client, y: r.y, kind: 'phone', label: 'Celular' }} />
            <Bars x={ends.client} y={r.y - 52} level={r.level} text="" />
            <text x={narrow ? NARROW_W - 6 : 860} y={r.y + 58} className="scene-note" textAnchor={narrow ? 'end' : 'middle'}>
              {r.note}
            </text>
          </g>
        )
      })}
      {narrow ? (
        rows.map((r) => <Wall key={r.name} x={box.wall} y={r.y - 78} h={150} />)
      ) : (
        <Wall x={box.wall} y={70} h={450} />
      )}
      <Caption narrowAt={narrow ? 512 : undefined}>Mesma distância e mesma parede: o 5 GHz perde mais força</Caption>
    </>
  )
}

const SCRAMBLED = ['x9#fQ2', 'k@7Lz!', '%tR4w&']

function Password({ now, narrow }: SceneProps) {
  const phone = narrow ? { x: 85, y: 280 } : { x: 220, y: 270 }
  const ap = narrow ? { x: 320, y: 130 } : { x: 610, y: 150 }
  const spy = narrow ? { x: 320, y: 420 } : { x: 590, y: 430 }
  const CYCLE = 6400
  const clock = now + 3200
  const t = clock % CYCLE
  // tempo que a onda leva para alcançar os dois ouvintes
  const heard = t > (narrow ? 2200 : 3100)
  const noise = SCRAMBLED[Math.floor(clock / CYCLE) % SCRAMBLED.length]
  return (
    <>
      <Rings x={phone.x} y={phone.y} t={t} reach={720} burst={1500} />
      <DiagramNode
        node={{ id: 'phone', ...phone, kind: 'phone', label: 'Celular', sub: 'tem a senha' }}
      />
      <DiagramNode
        node={{ id: 'ap', ...ap, kind: 'node', label: 'AP', sub: 'tem a senha' }}
      />
      <DiagramNode
        node={{ id: 'spy', ...spy, kind: 'computer', label: 'Curioso', sub: 'sem a senha' }}
      />
      <Bubble x={phone.x} y={phone.y - 60} text="oi, tudo bem?" tone="ok" />
      {heard && <Bubble x={narrow ? ap.x : 740} y={narrow ? ap.y - 60 : 150} text="oi, tudo bem?" tone="ok" />}
      {heard && <Bubble x={narrow ? spy.x : 690} y={narrow ? spy.y - 60 : 430} text={noise} tone="bad" />}
      <Caption narrowAt={narrow ? 552 : undefined}>A onda chega aos dois, mas só quem tem a senha entende</Caption>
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

function ChainBlock({ block, x, y, on, now }: { block: (typeof CHAIN)[number]; x: number; y: number; on: boolean; now: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <rect x={-85} y={-60} width={170} height={120} rx={12} className={on ? 'chain-block chain-block-on' : 'chain-block'} />
      <text y={-36} className="chain-title" textAnchor="middle">
        {block.title}
      </text>
      <SignalArt signal={block.signal} now={now} />
      <text y={46} className="scene-note" textAnchor="middle">
        {block.note}
      </text>
    </g>
  )
}

/** em pé: o transmissor desce à esquerda, a onda cruza embaixo e o receptor sobe à direita */
function SignalPathNarrow({ now, stage, says }: { now: number; stage: number; says: string }) {
  const TX = 108
  const RX = 312
  const rowY = (row: number) => 102 + row * 150
  const air = 672
  const fronts = []
  const length = RX - TX - 48
  for (let s = (now * 0.045) % 20; s < length; s += 20) {
    const t = s / length
    const h = 8 + 14 * t
    const x = TX + 24 + s
    fronts.push(
      <path
        key={Math.floor(s / 20)}
        d={`M ${x - h * 0.45} ${air - h} Q ${x + h * 0.45} ${air} ${x - h * 0.45} ${air + h}`}
        opacity={Math.min(1, s / 14, (length - s) / 14) * (1 - 0.6 * t)}
      />,
    )
  }
  return (
    <>
      {[
        { x: TX, label: 'TRANSMISSOR' },
        { x: RX, label: 'RECEPTOR' },
      ].map((f) => (
        <g key={f.x}>
          <text x={f.x} y={20} className="chain-frame-label" textAnchor="middle">
            {f.label}
          </text>
          <rect x={f.x - 97} y={30} width={194} height={594} rx={18} className="chain-frame" />
          <path
            d={`M ${f.x} 612 V 672 M ${f.x - 13} 654 L ${f.x} 672 L ${f.x + 13} 654`}
            className="chain-antenna"
          />
        </g>
      ))}
      <g className="radio-link" style={{ stroke: WIFI }}>
        {fronts}
      </g>
      <text x={NARROW_W / 2} y={716} className={stage === CHANNEL ? 'chain-title chain-title-on' : 'chain-title'} textAnchor="middle">
        Canal: o ar, com ruído
      </text>
      <path
        d={`M 118 736 ${Array.from({ length: 23 }, (_, i) => `l 8 ${(i % 2 ? -1 : 1) * (6 + 5 * Math.sin(i * 2.1 + now * 0.008))}`).join(' ')}`}
        className="chain-noise"
      />
      {[0, 1, 2].map((row) => (
        <g key={row}>
          <path
            d={`M ${TX} ${rowY(row) + 63} v 23 m -6 -8 l 6 8 l 6 -8`}
            className={stage > row ? 'chain-arrow chain-arrow-on' : 'chain-arrow'}
          />
          <path
            d={`M ${RX} ${rowY(row + 1) - 63} v -23 m -6 8 l 6 -8 l 6 8`}
            className={stage >= 8 - row ? 'chain-arrow chain-arrow-on' : 'chain-arrow'}
          />
        </g>
      ))}
      {CHAIN.map((b) => (
        <ChainBlock
          key={b.stage}
          block={b}
          x={b.stage < CHANNEL ? TX : RX}
          y={rowY(b.stage < CHANNEL ? b.stage : 8 - b.stage)}
          on={b.stage === stage}
          now={now}
        />
      ))}
      <Caption narrowAt={780}>{says}</Caption>
    </>
  )
}

function SignalPath({ now, narrow }: SceneProps) {
  const stage = Math.floor(now / 2800) % 9
  const says = CHAIN.find((b) => b.stage === stage)?.says ?? '5. No ar, a onda enfraquece e se mistura com ruído'
  if (narrow) return <SignalPathNarrow now={now} stage={stage} says={says} />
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
        <ChainBlock key={b.stage} block={b} x={b.x} y={b.y} on={b.stage === stage} now={now} />
      ))}
      <Caption>{says}</Caption>
    </>
  )
}

const SCENES: Record<RadioSceneId, { label: string; /** altura do desenho na tela estreita */ narrowHeight: number; draw: (p: SceneProps) => ReactNode }> = {
  propagacao: {
    label: 'Ondas circulares saem do ponto de acesso e enfraquecem com a distância e ao cruzar a parede',
    narrowHeight: 590,
    draw: Propagation,
  },
  'caminho-do-sinal': {
    label:
      'Mensagem, codificador, modulador e amplificador no transmissor; o ar com ruído; amplificador, demodulador, decodificador e mensagem no receptor',
    narrowHeight: 820,
    draw: SignalPath,
  },
  'ponto-de-acesso': {
    label: 'O ponto de acesso anuncia a rede e cada aparelho transmite na sua vez',
    narrowHeight: 590,
    draw: AccessPoint,
  },
  faixas: {
    label: 'A onda de 2,4 GHz é mais comprida e atravessa a parede com mais força que a de 5 GHz',
    narrowHeight: 550,
    draw: Bands,
  },
  senha: {
    label: 'A onda do celular chega ao ponto de acesso e a um curioso, que só vê dados embaralhados',
    narrowHeight: 590,
    draw: Password,
  },
}

export default function RadioScene({
  scene,
  playing,
  narrow,
}: {
  scene: RadioSceneId
  playing: boolean
  narrow: boolean
}) {
  const now = useNow(playing)
  const { label, narrowHeight, draw: Scene } = SCENES[scene]
  const width = narrow ? NARROW_W : 1000
  const height = narrow ? narrowHeight : 640
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={narrow ? 'diagram diagram-narrow' : 'diagram'} role="img" aria-label={label}>
      <defs>
        <pattern id="bricks" width="26" height="24" patternUnits="userSpaceOnUse">
          <path d="M 0 0 H 26 M 0 12 H 26 M 13 0 V 12 M 4 12 V 24" className="brick-lines" />
        </pattern>
      </defs>
      <rect width={width} height={height} className="diagram-bg" />
      <Scene now={now} narrow={narrow} />
    </svg>
  )
}
