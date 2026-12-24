import { useRef, useState } from 'react'
import type { Track } from '../courses'
import { setName, useProgress, type ExamResult } from '../progress'

const W = 1123
const H = 794

export default function Certificate({ track }: { track: Track }) {
  const { exams, name } = useProgress()
  const svgRef = useRef<SVGSVGElement>(null)
  const [error, setError] = useState(false)
  const result = exams[track.id]
  const ready = name.trim().length > 0

  const header = (
    <header className="study-header no-print">
      <a className="btn-ghost" href={`#/trilha/${track.id}`}>
        ← Trilha
      </a>
      <div>
        <h1>Certificado</h1>
        <span className="lesson-subtitle">{track.certificate}</span>
      </div>
    </header>
  )

  if (!result) {
    return (
      <div className="study">
        {header}
        <section className="challenge">
          <h2>🔒 Certificado ainda não conquistado</h2>
          <p>Conclua as lições e passe na prova final da trilha para liberar o certificado.</p>
          <a className="btn btn-primary" href={`#/prova/${track.id}`}>
            Ir para a prova →
          </a>
        </section>
      </div>
    )
  }

  const download = async () => {
    setError(false)
    try {
      await downloadPng(svgRef.current!, `certificado-${track.id}.png`)
    } catch {
      setError(true)
    }
  }

  return (
    <div className="study study-wide">
      {header}
      <div className="cert-controls no-print">
        <label>
          Nome no certificado
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome completo"
            maxLength={70}
            autoComplete="name"
          />
        </label>
        <button className="btn btn-primary" onClick={download} disabled={!ready}>
          Baixar imagem
        </button>
        <button className="btn" onClick={() => window.print()} disabled={!ready}>
          Imprimir ou salvar PDF
        </button>
      </div>
      {error && (
        <p className="feedback feedback-bad no-print" role="alert">
          Não foi possível gerar a imagem neste navegador. Use “Imprimir ou salvar PDF”.
        </p>
      )}
      <CertificateSvg svgRef={svgRef} track={track} name={name.trim()} result={result} />
      <p className="cert-note no-print">
        Este é um certificado de estudo autodidata, gerado no seu navegador. Seu nome não é enviado a
        nenhum servidor.
      </p>
      {track.id === 'libremesh' && (
        <section className="challenge no-print">
          <h2>🛠️ E agora? Ponha em prática</h2>
          <p>Siga o passo a passo para instalar o LibreMesh num roteador de verdade.</p>
          <a className="btn btn-primary" href="#/instalar">
            Escolher meu roteador →
          </a>
        </section>
      )}
    </div>
  )
}

// Cores e fontes ficam no próprio SVG para que a imagem exportada não dependa do CSS da página.
function CertificateSvg({
  svgRef,
  track,
  name,
  result,
}: {
  svgRef: React.Ref<SVGSVGElement>
  track: Track
  name: string
  result: ExamResult
}) {
  const date = new Date(result.date).toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const shown = name || 'Seu nome aqui'
  // nomes longos diminuem para caber na largura útil
  const nameSize = Math.min(56, Math.floor(1500 / shown.length))
  const sans = 'system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif'
  const serif = 'Georgia, Times New Roman, serif'
  const nodes = [
    [70, 90], [170, 60], [250, 130], [130, 170], [60, 240],
  ]
  const links = [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [1, 3]]
  const mesh = (
    <g stroke="#12b76a" strokeWidth={2} fill="#ffffff" opacity={0.45}>
      {links.map(([a, b]) => (
        <line key={`${a}-${b}`} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} />
      ))}
      {nodes.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={9} />
      ))}
    </g>
  )

  return (
    <svg
      ref={svgRef}
      className="certificate"
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Certificado de ${track.certificate} para ${shown}`}
    >
      <rect width={W} height={H} fill="#ffffff" />
      {mesh}
      <g transform={`rotate(180 ${W / 2} ${H / 2})`}>{mesh}</g>
      <rect x={24} y={24} width={W - 48} height={H - 48} rx={14} fill="none" stroke="#12b76a" strokeWidth={4} />
      <rect x={36} y={36} width={W - 72} height={H - 72} rx={8} fill="none" stroke="#a7e3c6" strokeWidth={1.5} />
      <g textAnchor="middle" fontFamily={sans} fill="#17202e">
        <text x={W / 2} y={128} fontSize={24} fontWeight={700} fill="#0c9a57">
          LibreMesh Explorer
        </text>
        <text x={W / 2} y={204} fontSize={46} fontWeight={700} fontFamily={serif}>
          Certificado de Conclusão
        </text>
        <text x={W / 2} y={276} fontSize={20} fill="#5a6474">
          Certificamos que
        </text>
        <text
          x={W / 2}
          y={352}
          fontSize={nameSize}
          fontStyle="italic"
          fontFamily={serif}
          fill={name ? '#17202e' : '#9aa4ba'}
        >
          {shown}
        </text>
        <line x1={240} x2={W - 240} y1={378} y2={378} stroke="#c4ccda" strokeWidth={1.5} />
        <text x={W / 2} y={428} fontSize={20} fill="#5a6474">
          concluiu as {track.lessons.length} lições e passou na prova final do curso
        </text>
        <text x={W / 2} y={488} fontSize={34} fontWeight={700}>
          {track.certificate}
        </text>
        <text x={W / 2} y={536} fontSize={18} fill="#5a6474">
          com {result.score} acertos em {result.total} questões
        </text>
        <text x={W / 2} y={634} fontSize={20} fontWeight={600}>
          {date}
        </text>
        <text x={W / 2} y={690} fontSize={16} fill="#5a6474">
          Curso livre, aberto e gratuito · um projeto da Coolab
        </text>
      </g>
    </svg>
  )
}

async function downloadPng(svg: SVGSVGElement, filename: string) {
  const copy = svg.cloneNode(true) as SVGSVGElement
  // sem largura e altura explícitas, alguns navegadores desenham uma imagem vazia
  copy.setAttribute('width', String(W))
  copy.setAttribute('height', String(H))
  const source = new XMLSerializer().serializeToString(copy)

  const img = new Image()
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(source)}`
  await img.decode()

  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = W * scale
  canvas.height = H * scale
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('canvas vazio')

  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
