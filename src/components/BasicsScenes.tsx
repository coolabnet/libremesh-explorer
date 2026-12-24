// Cenas da trilha Fundamentos: camadas, máscara de sub-rede, CIDR e cabos.
import { Caption, W } from './SceneCaption'

// ---------------------------------------------------------------- camadas: embrulhar e desembrulhar

const LAYERS = [
  { text: 'Aplicação: “oi, tudo bem?”', wrap: '1. O aplicativo cria a mensagem', open: '8. O aplicativo lê a mensagem' },
  { text: 'Transporte: portas (TCP)', wrap: '2. O transporte acrescenta as portas', open: '7. O transporte confere e abre' },
  { text: 'Rede: IPs de origem e destino', wrap: '3. A rede acrescenta os IPs', open: '6. A rede confere o IP e abre' },
  { text: 'Enlace: MACs deste trecho', wrap: '4. O enlace acrescenta os MACs', open: '' },
]

export function Wrapping({ now }: { now: number }) {
  const TURN = 2600
  const stage = Math.floor(now / TURN) % 8
  const t = (now % TURN) / TURN
  const travelling = stage === 4
  const visible = stage < 4 ? stage + 1 : travelling ? 4 : 8 - stage
  // sai pela direita de quem envia e entra pela esquerda de quem recebe
  const dx = travelling ? (t < 0.5 ? t * 2 : t * 2 - 2) * W : 0
  const title = travelling ? 'No cabo ou no ar' : stage < 4 ? 'Quem envia embrulha' : 'Quem recebe desembrulha'
  const says = travelling ? '5. Vira sinal e viaja' : stage < 4 ? LAYERS[stage].wrap : LAYERS[7 - stage].open
  return (
    <>
      <text x={W / 2} y={42} className="conn-title" textAnchor="middle">
        {title}
      </text>
      <g transform={`translate(${dx}, 0)`}>
        {LAYERS.slice(0, visible)
          .map((layer, k) => {
            const inset = (3 - k) * 30
            const top = 66 + (3 - k) * 62
            return (
              <g key={layer.text}>
                <rect
                  x={40 + inset}
                  y={top}
                  width={520 - inset * 2}
                  height={k === 0 ? 84 : 84 + k * 80}
                  rx={12}
                  className={`conn-layer conn-layer-${k} ${k === visible - 1 ? 'conn-box-on' : ''}`}
                />
                <text x={W / 2} y={top + (k === 0 ? 50 : 38)} className="conn-title" textAnchor="middle">
                  {layer.text}
                </text>
              </g>
            )
          })
          // a camada de fora fica atrás
          .reverse()}
      </g>
      <Caption>{says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- máscara em bits

const IP = [192, 168, 1, 10]
const PREFIXES = [
  { bits: 24, says: '/24: três grupos de rede, um de host' },
  { bits: 16, says: '/16: menos bits de rede, mais aparelhos' },
  { bits: 25, says: '/25: a divisa pode cair no meio do grupo' },
]

const toBits = (n: number) => n.toString(2).padStart(8, '0')

export function Mask({ now }: { now: number }) {
  const { bits, says } = PREFIXES[Math.floor(now / 5000) % PREFIXES.length]
  const cell = 36
  const x0 = 156
  return (
    <>
      <text x={136} y={42} className="conn-title" textAnchor="end">
        IP
      </text>
      <text x={x0 + 4 * cell} y={42} className="conn-title" textAnchor="middle">
        em bits
      </text>
      <text x={464} y={42} className="conn-title">
        máscara
      </text>
      {IP.map((octet, row) => {
        const y = 62 + row * 74
        const net = Math.max(0, Math.min(8, bits - row * 8))
        const mask = 256 - 2 ** (8 - net)
        return (
          <g key={row}>
            <text x={136} y={y + 32} className="conn-code" textAnchor="end">
              {octet}
            </text>
            {toBits(octet)
              .split('')
              .map((bit, i) => (
                <g key={i} transform={`translate(${x0 + i * cell}, ${y})`}>
                  <rect width={cell - 3} height={48} rx={5} className={i < net ? 'bit-net' : 'bit-host'} />
                  <text x={(cell - 3) / 2} y={31} className="bit-text" textAnchor="middle">
                    {bit}
                  </text>
                </g>
              ))}
            <text x={464} y={y + 32} className="conn-code">
              {mask}
            </text>
          </g>
        )
      })}
      <rect x={96} y={372} width={22} height={22} rx={4} className="bit-net" />
      <text x={128} y={390} className="conn-label">
        {`${bits} bits de rede`}
      </text>
      <rect x={326} y={372} width={22} height={22} rx={4} className="bit-host" />
      <text x={358} y={390} className="conn-label">
        {`${32 - bits} bits de host`}
      </text>
      <Caption>{says}</Caption>
    </>
  )
}

// ---------------------------------------------------------------- CIDR: a mesma faixa em pedaços

const CUTS = [
  { prefix: 24, parts: 1, says: '/24: .10 e .150 estão na mesma rede' },
  { prefix: 25, parts: 2, says: '/25: agora cada um está numa rede' },
  { prefix: 26, parts: 4, says: '/26: quatro redes, ainda menores' },
]

export function Split({ now }: { now: number }) {
  const active = Math.floor(now / 3500) % CUTS.length
  const x0 = 30
  const width = 540
  const at = (host: number) => x0 + ((host + 0.5) / 256) * width
  const hosts = [10, 150]
  return (
    <>
      {hosts.map((h) => (
        <g key={h}>
          <text x={at(h)} y={36} className="conn-code" textAnchor="middle">
            .{h}
          </text>
          <line x1={at(h)} y1={46} x2={at(h)} y2={394} className="conn-life" />
        </g>
      ))}
      {CUTS.map((cut, i) => {
        const y = 96 + i * 116
        const size = 256 / cut.parts
        return (
          <g key={cut.prefix}>
            <text x={x0 + width} y={y - 12} className="conn-label conn-halo" textAnchor="end">
              {`/${cut.prefix}: ${size - 2} aparelhos${cut.parts > 1 ? ' em cada' : ''}`}
            </text>
            {Array.from({ length: cut.parts }, (_, p) => (
              <g key={p}>
                <rect
                  x={x0 + (p * width) / cut.parts + 2}
                  y={y}
                  width={width / cut.parts - 4}
                  height={52}
                  rx={8}
                  className={i === active ? 'conn-box conn-box-on' : 'conn-box'}
                />
                <text x={x0 + ((p + 0.5) * width) / cut.parts} y={y + 32} className="conn-label" textAnchor="middle">
                  {`.${p * size}–.${(p + 1) * size - 1}`}
                </text>
              </g>
            ))}
            {hosts.map((h) => (
              <circle key={h} cx={at(h)} cy={y + 52} r={8} className="conn-dot" />
            ))}
          </g>
        )
      })}
      <Caption>{CUTS[active].says}</Caption>
    </>
  )
}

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
