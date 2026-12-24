// Cenas da lição de cabos: cobre, fibra e conectores. Os desenhos não estão em escala.
import { Caption, W } from './SceneCaption'

// ---------------------------------------------------------------- cabo direto e cruzado

const ORANGE = '#f97316'
const GREEN = '#16a34a'
const BLUE = '#2563eb'
const BROWN = '#92400e'

interface Wire {
  name: string
  color: string
  striped?: boolean
}

const wire = (name: string, color: string): Wire[] => [
  { name: `branco-${name}`, color, striped: true },
  { name, color },
]
const [WO, O] = wire('laranja', ORANGE)
const [WG, G] = wire('verde', GREEN)
const [WB, B] = wire('azul', BLUE)
const [WBR, BR] = wire('marrom', BROWN)

// ordem dos pinos 1 a 8 nos padrões TIA/EIA-568
const T568B = [WO, O, WG, B, WB, G, WBR, BR]
const T568A = [WG, G, WO, B, WB, O, WBR, BR]

export function Cables({ now }: { now: number }) {
  const TURN = 6000
  const crossed = Math.floor(now / TURN) % 2 === 1
  const t = (now % 2000) / 2000
  const right = crossed ? T568A : T568B
  const pinY = (pin: number) => 80 + pin * 42
  const x1 = 200
  const x2 = 400
  return (
    <>
      <text x={x1 - 8} y={42} className="conn-title" textAnchor="end">
        Ponta 1
      </text>
      <text x={W / 2} y={42} className="conn-title" textAnchor="middle">
        {crossed ? 'CRUZADO' : 'DIRETO'}
      </text>
      <text x={x2 + 8} y={42} className="conn-title">
        Ponta 2
      </text>
      {T568B.map((w, pin) => {
        const line = { x1, y1: pinY(pin), x2, y2: pinY(right.indexOf(w)) }
        return (
          <g key={w.name}>
            <line {...line} className="wire-edge" />
            <line {...line} className="wire" style={{ stroke: w.striped ? '#ffffff' : w.color }} />
            {w.striped && <line {...line} className="wire" style={{ stroke: w.color }} strokeDasharray="9 9" />}
            <text x={x1 - 8} y={pinY(pin) + 6} className="conn-label" textAnchor="end">
              {`${w.name} ${pin + 1}`}
            </text>
            <text x={x2 + 8} y={pinY(pin) + 6} className="conn-label">
              {`${pin + 1} ${right[pin].name}`}
            </text>
          </g>
        )
      })}
      {[0, 1].map((pin) => {
        const end = pinY(right.indexOf(T568B[pin]))
        return (
          <circle
            key={pin}
            cx={x1 + (x2 - x1) * t}
            cy={pinY(pin) + (end - pinY(pin)) * t}
            r={9}
            className="conn-dot wire-signal"
          />
        )
      })}
      <Caption>{crossed ? 'Os fios 1 e 2 chegam nos pinos 3 e 6' : 'As duas pontas têm a mesma ordem de cores'}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- peças do cabo de rede

/** fio desenhado por um caminho SVG; os "branco-cor" são listrados */
function WirePath({ d, wire }: { d: string; wire: Wire }) {
  return (
    <>
      <path d={d} className="wire-edge" />
      <path d={d} className="wire" style={{ stroke: wire.striped ? '#ffffff' : wire.color }} />
      {wire.striped && <path d={d} className="wire" style={{ stroke: wire.color }} strokeDasharray="8 8" />}
    </>
  )
}

const MID = 240
const pinAt = (pin: number) => MID - 84 + pin * 24

// cada par, com o fio de cima primeiro; tranças de passos diferentes, como no cabo real
const PAIRS = [
  { wires: [WO, O], turns: 5 },
  { wires: [WG, G], turns: 6 },
  { wires: [B, WB], turns: 4 },
  { wires: [WBR, BR], turns: 7 },
]
const pairAt = (pair: number) => MID - 72 + pair * 48
const SPREAD = 9

function Twisted({ from, to }: { from: number; to: number }) {
  return (
    <>
      {PAIRS.map(({ wires, turns }, p) => {
        const half = (to - from) / (turns * 2)
        // meia volta por vez, alternando qual fio passa por cima
        return Array.from({ length: turns * 2 }, (_, k) => {
          const x = from + k * half
          const strand = (i: number) => {
            const side = (i === 0 ? -1 : 1) * (k % 2 ? -1 : 1) * SPREAD
            const y = pairAt(p)
            return `M ${x} ${y + side} C ${x + half / 2} ${y + side}, ${x + half / 2} ${y - side}, ${x + half} ${y - side}`
          }
          const order = k % 2 ? [1, 0] : [0, 1]
          return order.map((i) => <WirePath key={`${p}-${k}-${i}`} d={strand(i)} wire={wires[i]} />)
        })
      })}
    </>
  )
}

/** fios destrançados, do par até a posição do pino na ordem T568B */
function Fan({ from, to, end }: { from: number; to: number; end: number }) {
  const mid = (from + to) / 2
  return (
    <>
      {PAIRS.flatMap(({ wires }, p) =>
        wires.map((w, i) => {
          const y0 = pairAt(p) + (i === 0 ? -SPREAD : SPREAD)
          const y1 = pinAt(T568B.indexOf(w))
          return <WirePath key={w.name} wire={w} d={`M ${from} ${y0} C ${mid} ${y0}, ${mid} ${y1}, ${to} ${y1} H ${end}`} />
        }),
      )}
    </>
  )
}

function Jacket({ to }: { to: number }) {
  return <rect x={-20} y={MID - 98} width={to + 20} height={196} rx={14} className="cable-jacket" />
}

function Rj45({ x, width, pressed = true }: { x: number; width: number; pressed?: boolean }) {
  return (
    <>
      <rect x={x} y={MID - 106} width={width} height={212} rx={8} className="rj45-body" />
      {T568B.map((w, pin) => (
        <rect
          key={w.name}
          x={x + width - 44}
          y={pinAt(pin) - 5}
          width={36}
          height={10}
          rx={2}
          className="rj45-pin"
          opacity={pressed ? 1 : 0.45}
        />
      ))}
    </>
  )
}

// ---------------------------------------------------------------- par trançado por dentro

const CABLE_PARTS = [
  { label: 'Capa', x: 72, says: 'A capa protege os fios' },
  { label: '4 pares trançados', x: 242, says: 'As tranças reduzem a interferência' },
  { label: 'Conector RJ45', x: 482, says: 'No RJ45, cada fio toca um contato' },
]

export function TwistedPair({ now }: { now: number }) {
  const active = Math.floor(now / 3000) % CABLE_PARTS.length
  const dim = (part: number) => (part === active ? 1 : 0.4)
  return (
    <>
      {CABLE_PARTS.map((p, i) => (
        <text key={p.label} x={p.x} y={104} className={i === active ? 'conn-title' : 'conn-label'} textAnchor="middle">
          {p.label}
        </text>
      ))}
      <g opacity={dim(1)}>
        <Twisted from={140} to={340} />
      </g>
      <g opacity={dim(2)}>
        <Fan from={340} to={420} end={520} />
        <Rj45 x={410} width={140} />
        {T568B.map((w, pin) => (
          <text key={w.name} x={572} y={pinAt(pin) + 6} className="conn-label" textAnchor="middle">
            {pin + 1}
          </text>
        ))}
      </g>
      <g opacity={dim(0)}>
        <Jacket to={142} />
      </g>
      <Caption>{CABLE_PARTS[active].says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- crimpagem

const CRIMP = [
  { title: 'Decapar', says: '1. Retire uns 3 cm da capa, sem ferir os fios' },
  { title: 'Ordenar', says: '2. Destrance e ponha os fios na ordem das cores' },
  { title: 'Encaixar', says: '3. Corte reto e empurre até o fim do conector' },
  { title: 'Crimpar', says: '4. Aperte: os contatos entram em cada fio' },
]

export function Crimping({ now }: { now: number }) {
  const TURN = 3400
  const stage = Math.floor(now / TURN) % CRIMP.length
  // o movimento ocupa a primeira metade da etapa; depois a peça fica parada
  const move = Math.min(1, ((now % TURN) / TURN) * 2)
  const jaw = stage === 3 ? 60 * (1 - move) : 60
  return (
    <>
      <text x={W / 2} y={46} className="conn-title" textAnchor="middle">
        {CRIMP[stage].title}
      </text>
      {stage === 0 && (
        <>
          <Twisted from={180} to={380} />
          <Jacket to={182} />
          <rect x={182 + move * 260} y={MID - 98} width={150} height={196} rx={14} className="cable-jacket" opacity={1 - move * 0.6} />
        </>
      )}
      {stage === 1 && (
        <>
          <Fan from={180} to={280} end={400} />
          <Jacket to={182} />
          {T568B.map((w, pin) => (
            <text key={w.name} x={412} y={pinAt(pin) + 6} className="conn-label">
              {`${pin + 1} ${w.name}`}
            </text>
          ))}
        </>
      )}
      {stage >= 2 && (
        <>
          <Fan from={200} to={270} end={385} />
          <Jacket to={202} />
          <g transform={`translate(${stage === 2 ? (1 - move) * 170 : 0}, 0)`}>
            <Rj45 x={180} width={220} pressed={stage === 3 && move === 1} />
          </g>
        </>
      )}
      {stage === 3 && (
        <>
          <path d={`M 330 ${MID - 170 - jaw / 3} H 430 V ${MID - 108 - jaw / 3} H 330 Z`} className="crimp-jaw" />
          <path d={`M 330 ${MID + 170 + jaw / 3} H 430 V ${MID + 108 + jaw / 3} H 330 Z`} className="crimp-jaw" />
          <text x={446} y={MID - 130} className="conn-label">
            alicate
          </text>
        </>
      )}
      <Caption>{CRIMP[stage].says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- patch panel e rack

const ROUTE = [
  { points: [[85, 176], [85, 322]], says: '1. Um cabo curto vai do computador à tomada' },
  { points: [[85, 340], [215, 340], [215, 152], [311, 152]], says: '2. Por dentro da parede, chega ao patch panel' },
  { points: [[311, 152], [311, 282]], says: '3. Outro cabo curto liga o patch panel ao switch' },
]

/** ponto a uma fração (0 a 1) do comprimento de uma linha quebrada */
function along(points: number[][], t: number) {
  const lengths = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1]))
  let left = t * lengths.reduce((a, b) => a + b, 0)
  for (const [i, len] of lengths.entries()) {
    if (left <= len || i === lengths.length - 1) {
      const k = Math.min(1, left / len)
      return [points[i][0] + (points[i + 1][0] - points[i][0]) * k, points[i][1] + (points[i + 1][1] - points[i][1]) * k]
    }
    left -= len
  }
  return points[0]
}

const CORDS = [BLUE, ORANGE, GREEN, BLUE, BROWN, ORANGE]
const portX = (i: number) => 296 + i * 46

function Ports({ y }: { y: number }) {
  return (
    <>
      {CORDS.map((_, i) => (
        <path key={i} d={`M ${portX(i)} ${y} h 30 v 24 h -8 v 5 h -14 v -5 h -8 Z`} className="rack-port" />
      ))}
    </>
  )
}

export function Rack({ now }: { now: number }) {
  const TURN = 3200
  const active = Math.floor(now / TURN) % ROUTE.length
  const [x, y] = along(ROUTE[active].points, (now % TURN) / TURN)
  return (
    <>
      <text x={424} y={44} className="conn-title" textAnchor="middle">
        Rack
      </text>
      <rect x={264} y={58} width={320} height={346} rx={10} className="rack-frame" />
      <rect x={280} y={96} width={290} height={84} rx={6} className="conn-box" />
      <text x={425} y={124} className="conn-label" textAnchor="middle">
        Patch panel
      </text>
      <rect x={280} y={258} width={290} height={84} rx={6} className="conn-box" />
      <text x={425} y={328} className="conn-label" textAnchor="middle">
        Switch
      </text>
      <Ports y={138} />
      <Ports y={268} />

      {/* computador e tomada */}
      <rect x={30} y={76} width={110} height={76} rx={8} className="conn-box" />
      <rect x={40} y={86} width={90} height={56} rx={3} className="rack-screen" />
      <path d="M 60 176 H 110 M 85 152 V 176" className="rack-stand" />
      <text x={85} y={58} className="conn-label" textAnchor="middle">
        Computador
      </text>
      <rect x={55} y={312} width={60} height={60} rx={6} className="conn-box" />
      <path d="M 70 330 h 30 v 20 h -8 v 5 h -14 v -5 h -8 Z" className="rack-port" />
      <text x={85} y={396} className="conn-label" textAnchor="middle">
        Tomada
      </text>

      {CORDS.map((color, i) => (
        <path
          key={i}
          d={`M ${portX(i) + 15} 152 V 282`}
          className="rack-cord"
          style={{ stroke: color }}
        />
      ))}
      {ROUTE.slice(0, 2).map((r, i) => (
        <polyline
          key={i}
          points={r.points.map((p) => p.join(',')).join(' ')}
          className="rack-cord"
          style={{ stroke: BLUE }}
          strokeDasharray={i === 1 ? '12 6' : undefined}
        />
      ))}
      <circle cx={x} cy={y} r={10} className="conn-dot wire-signal" />
      <Caption>{ROUTE[active].says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- os mesmos bits em três meios

const BITS = [1, 0, 1, 1, 0, 0, 1, 0]
const CELL = 60

export function Signals({ now }: { now: number }) {
  const shift = (now / 30) % (CELL * BITS.length)
  // células visíveis, com uma de folga de cada lado
  const cells = Array.from({ length: 11 }, (_, k) => {
    const i = k - 1 - Math.floor(shift / CELL)
    return { i, x: 30 + (k - 1) * CELL + (shift % CELL), bit: BITS[((i % BITS.length) + BITS.length) % BITS.length] }
  })
  const top = (row: number) => 64 + row * 118
  const level = (bit: number) => top(0) + (bit ? 42 : 82)
  const copper = cells.map((c, k) => `${k ? 'L' : 'M'} ${c.x} ${level(c.bit)} H ${c.x + CELL}`).join(' ')
  const radio = cells
    .flatMap((c) =>
      Array.from({ length: 20 }, (_, s) => {
        const amp = c.bit ? 24 : 6
        return `${c.x + (s * CELL) / 20},${top(2) + 62 + amp * Math.sin((s / 20) * Math.PI * 6)}`
      }),
    )
    .join(' ')
  return (
    <>
      <clipPath id="sinais-clip">
        <rect x={30} y={0} width={540} height={420} />
      </clipPath>
      {['Cobre: eletricidade', 'Fibra: luz', 'Wi-Fi: ondas de rádio'].map((label, row) => (
        <g key={label}>
          <text x={30} y={top(row) + 20} className="conn-title">
            {label}
          </text>
          <rect x={30} y={top(row) + 32} width={540} height={60} rx={8} className={row === 1 ? 'signal-fiber' : 'conn-box'} />
        </g>
      ))}
      <g clipPath="url(#sinais-clip)">
        {cells.map((c) => (
          <text key={c.i} x={c.x + CELL / 2} y={44} className="conn-code" textAnchor="middle">
            {c.bit}
          </text>
        ))}
        <path d={copper} className="signal-copper" />
        {cells.map((c) =>
          c.bit ? <rect key={c.i} x={c.x + 8} y={top(1) + 52} width={CELL - 16} height={20} rx={10} className="light" /> : null,
        )}
        <polyline points={radio} className="signal-radio" />
      </g>
      <Caption>Os mesmos bits, em três tipos de sinal</Caption>
    </>
  )
}

// ---------------------------------------------------------------- fibra por dentro

const FIBER = [
  { label: 'Capa', x: 0, to: 122, h: 210, look: 'fiber-jacket', says: 'A capa protege o cabo por fora' },
  { label: 'Aramida', x: 122, to: 214, h: 156, look: 'fiber-aramid', says: 'A aramida aguenta o puxão na instalação' },
  { label: 'Revestimento', x: 214, to: 370, h: 104, look: 'fiber-coating', says: 'O revestimento protege o vidro de riscos' },
  { label: 'Casca', x: 370, to: 462, h: 60, look: 'fiber-cladding', says: 'A casca de vidro mantém a luz no núcleo' },
  { label: 'Núcleo', x: 462, to: 560, h: 18, look: 'fiber-core', says: 'O núcleo é o vidro por onde a luz passa' },
]

export function FiberInside({ now }: { now: number }) {
  const active = Math.floor(now / 2800) % FIBER.length
  return (
    <>
      {FIBER.map((part, i) => (
        <g key={part.label}>
          <rect
            x={part.x}
            y={MID - part.h / 2}
            width={part.to - part.x}
            height={part.h}
            className={`${part.look} ${i === active ? 'fiber-on' : 'fiber-part'}`}
          />
          <text
            x={(part.x + part.to) / 2}
            y={MID - part.h / 2 - 14}
            className={i === active ? 'conn-title' : 'conn-label'}
            textAnchor="middle"
          >
            {part.label}
          </text>
        </g>
      ))}
      {[0, 1, 2].map((k) => (
        <rect key={k} x={462 + ((now / 12 + k * 46) % 138)} y={MID - 5} width={18} height={10} rx={5} className="light" />
      ))}
      <Caption>{FIBER[active].says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- monomodo e multimodo

const X0 = 110
const X1 = 490
// ziguezagues dentro do núcleo largo: quanto mais voltas, mais comprido o caminho
const RAYS = [0, 2, 4]
const AMP = 22

const bounce = (x: number, zigs: number) => {
  if (!zigs) return 0
  const phase = (((x - X0) / (X1 - X0)) * zigs + 0.25) % 1
  return AMP * (phase < 0.5 ? 4 * phase - 1 : 3 - 4 * phase)
}
const stretch = (zigs: number) => Math.hypot(1, (4 * AMP * zigs) / (X1 - X0))

function Pulse({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return (
    <path
      d={`M ${x - 32} ${y} H ${x - width} C ${x - width / 2} ${y}, ${x - width / 2} ${y - height}, ${x} ${y - height} S ${x + width / 2} ${y}, ${x + width} ${y} H ${x + 32}`}
      className="pulse"
    />
  )
}

export function Modes({ now }: { now: number }) {
  const CYCLE = 4000
  const t = (now % CYCLE) / 2200
  const single = Math.floor(now / CYCLE) % 2 === 1
  const fibers = [
    { y: 122, core: 54, rays: RAYS, title: 'Multimodo: núcleo de 50 µm', reach: 'até centenas de metros', out: [28, 22] },
    { y: 320, core: 10, rays: [0], title: 'Monomodo: núcleo de 9 µm', reach: 'dezenas de quilômetros', out: [12, 46] },
  ]
  return (
    <>
      {fibers.map((f, row) => (
        <g key={f.title}>
          <text x={W / 2} y={f.y - 66} className="conn-title" textAnchor="middle">
            {f.title}
          </text>
          <rect x={X0} y={f.y - 50} width={X1 - X0} height={100} className="fiber-cladding fiber-part" />
          <rect x={X0} y={f.y - f.core / 2} width={X1 - X0} height={f.core} className="fiber-core" />
          {f.rays.map((zigs) => {
            const x = X0 + ((X1 - X0) * t) / stretch(zigs)
            const path = Array.from({ length: 96 }, (_, k) => {
              const px = X0 + (k * (X1 - X0)) / 95
              return `${px},${f.y + bounce(px, zigs)}`
            }).join(' ')
            return (
              <g key={zigs}>
                <polyline points={path} className="ray" />
                {x <= X1 && <circle cx={x} cy={f.y + bounce(x, zigs)} r={7} className="light" />}
              </g>
            )
          })}
          <Pulse x={62} y={f.y + 20} width={12} height={46} />
          <Pulse x={538} y={f.y + 20} width={f.out[0]} height={f.out[1]} />
          <text x={W / 2} y={f.y + 76} className="conn-label" textAnchor="middle">
            {`Alcance: ${f.reach}`}
          </text>
          {(row === 1) === single && (
            <rect x={X0} y={f.y - 50} width={X1 - X0} height={100} className="fiber-frame" />
          )}
        </g>
      ))}
      <Caption>
        {single ? 'Um só caminho: o pulso chega nítido' : 'Vários caminhos: o pulso chega espalhado'}
      </Caption>
    </>
  )
}

// ---------------------------------------------------------------- conectores de fibra

const APC_GREEN = '#15803d'
const UPC_BLUE = '#1d4ed8'
const PLUGS = [
  { name: 'SC', hint: 'quadrado', x: 110, says: 'SC: empurra para encaixar, puxa para soltar' },
  { name: 'LC', hint: 'pequeno', x: 300, says: 'LC: o menor, comum nos módulos SFP' },
  { name: 'ST', hint: 'redondo', x: 490, says: 'ST: mais antigo, trava girando' },
]

function Plug({ name }: { name: string }) {
  const slim = name === 'LC'
  const h = slim ? 34 : 60
  return (
    <>
      <path d="M -88 0 H -50" className="fiber-cord" />
      <path d={`M -58 -7 L -26 ${-h / 3} V ${h / 3} L -58 7 Z`} className="plug-boot" />
      {name === 'ST' ? (
        <>
          <rect x={-28} y={-20} width={26} height={40} rx={4} className="plug-metal" />
          <rect x={-6} y={-29} width={38} height={58} rx={6} className="plug-metal" />
          <path d="M 4 -29 V 29 M 13 -29 V 29 M 22 -29 V 29" className="plug-groove" />
        </>
      ) : (
        <rect x={-28} y={-h / 2} width={62} height={h} rx={4} style={{ fill: UPC_BLUE }} className="plug-body" />
      )}
      {slim && <path d="M 26 -17 L -14 -34 L -20 -28 L 4 -17 Z" style={{ fill: UPC_BLUE }} className="plug-body" />}
      <rect x={34} y={slim ? -5 : -8} width={26} height={slim ? 10 : 16} rx={2} className="plug-ferrule" />
    </>
  )
}

export function FiberPlugs({ now }: { now: number }) {
  const TURN = 3000
  const active = Math.floor(now / TURN) % 5
  const t = (now % 1800) / 1800
  const polish = [
    { x: 160, slant: 0, color: UPC_BLUE, label: 'UPC (azul): reta' },
    { x: 440, slant: 12, color: APC_GREEN, label: 'APC (verde): inclinada' },
  ]
  const says =
    active < 3
      ? PLUGS[active].says
      : active === 3
        ? 'Na ponta inclinada, o reflexo sai do caminho'
        : 'Nunca ligue conector verde com azul'
  return (
    <>
      {PLUGS.map((p, i) => (
        <g key={p.name}>
          <g transform={`translate(${p.x}, 84)`} opacity={active === i || active > 2 ? 1 : 0.5}>
            <Plug name={p.name} />
          </g>
          <text x={p.x} y={148} className="conn-title" textAnchor="middle">
            {p.name}
          </text>
          <text x={p.x} y={174} className="conn-label" textAnchor="middle">
            {p.hint}
          </text>
        </g>
      ))}
      <text x={W / 2} y={226} className="conn-title" textAnchor="middle">
        A ponta, vista de perto
      </text>
      {polish.map((p) => {
        // a luz avança; na emenda, um pouco volta como reflexo
        const back = Math.max(0, t - 0.5) * 2
        return (
          <g key={p.label} transform={`translate(${p.x}, 306)`}>
            <path d={`M -112 -46 H ${-3 + p.slant} L ${-3 - p.slant} 46 H -112 Z`} style={{ stroke: p.color }} className="plug-face" />
            <path d={`M 112 -46 H ${3 + p.slant} L ${3 - p.slant} 46 H 112 Z`} style={{ stroke: p.color }} className="plug-face" />
            <path d="M -112 0 H 112" className="plug-core" />
            <circle cx={-105 + 210 * t} cy={0} r={8} className="light" />
            {t > 0.5 && <circle cx={-90 * back} cy={p.slant ? -40 * back : 0} r={5} className="light-back" />}
            <text y={80} className="conn-label" textAnchor="middle">
              {p.label}
            </text>
          </g>
        )
      })}
      <Caption>{says}</Caption>
    </>
  )
}
