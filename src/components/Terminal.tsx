import { useEffect, useRef, useState } from 'react'
import { execute, helpLines, type TermColor, type TermLine } from '../terminal-commands'

const PROMPT = 'root@libremesh:~#'

const CHIPS = ['help', 'ip link', 'ip route', 'batctl n', 'batctl o', 'wifi status', 'cat /etc/config/lime-community', 'voucher list', 'logread', 'lime-config']

const DEMO = ['hostname', 'ip link', 'batctl n', 'voucher list']

const DEFAULT_WELCOME: TermLine[] = [
  'LibreMesh Explorer — terminal simulado',
  { t: 'Digite "help" para ver os comandos.', c: 'dim' },
  '',
]

interface HistLine {
  kind: 'in' | 'out'
  text: string
  color?: TermColor
}

function toHist(line: TermLine): HistLine {
  if (typeof line === 'string') return { kind: 'out', text: line }
  return { kind: 'out', text: line.t, color: line.c }
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

export function TerminalWindow({
  chips,
  demo,
  welcome,
  compact = false,
  hideDemo = false,
  onCommand,
}: {
  chips?: string[]
  demo?: string[]
  welcome?: TermLine[]
  compact?: boolean
  hideDemo?: boolean
  /** avisa qual comando foi executado (com espaços normalizados) */
  onCommand?: (command: string) => void
}) {
  const [lines, setLines] = useState<HistLine[]>(() => (welcome ?? DEFAULT_WELCOME).map(toHist))
  const [input, setInput] = useState('')
  const [history, setHistory] = useState<string[]>([])
  const [histIdx, setHistIdx] = useState(-1)
  const [demoing, setDemoing] = useState(false)

  const inputRef = useRef<HTMLInputElement>(null)
  const screenRef = useRef<HTMLDivElement>(null)

  const finalChips = chips ?? CHIPS
  const finalDemo = demo ?? DEMO

  useEffect(() => {
    screenRef.current?.scrollTo({ top: screenRef.current.scrollHeight })
  }, [lines])

  const run = (raw: string) => {
    const trimmed = raw.trim()
    setLines((prev) => [...prev, { kind: 'in', text: trimmed }])
    if (!trimmed) return
    onCommand?.(trimmed.replace(/\s+/g, ' '))
    const [name, ...args] = trimmed.split(/\s+/)
    if (name === 'clear') {
      setLines([])
      return
    }
    const out = name === 'help' ? helpLines() : execute(name, args)
    setLines((prev) => [...prev, ...out.map(toHist)])
    setHistory((h) => [trimmed, ...h.filter((x) => x !== trimmed)].slice(0, 50))
  }

  const submit = () => {
    run(input)
    setInput('')
    setHistIdx(-1)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      submit()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      const ni = Math.min(histIdx + 1, history.length - 1)
      if (history.length > 0 && ni >= 0) {
        setHistIdx(ni)
        setInput(history[ni] ?? '')
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      const ni = histIdx - 1
      setHistIdx(ni)
      setInput(ni >= 0 ? (history[ni] ?? '') : '')
    }
  }

  const runDemo = async () => {
    if (demoing) return
    setDemoing(true)
    for (const cmd of finalDemo) {
      for (let i = 0; i <= cmd.length; i++) {
        setInput(cmd.slice(0, i))
        await sleep(34)
      }
      await sleep(200)
      run(cmd)
      setInput('')
      await sleep(520)
    }
    setDemoing(false)
    inputRef.current?.focus()
  }

  return (
    <div className={compact ? 'terminal-window terminal-window--compact' : 'terminal-window'}>
      <div className="terminal-titlebar">
        <span className="tdot tdot-red" />
        <span className="tdot tdot-yellow" />
        <span className="tdot tdot-green" />
        <span className="terminal-title">root@libremesh — ssh</span>
      </div>

      <div className="terminal-screen" ref={screenRef} onClick={() => inputRef.current?.focus()}>
        {lines.map((l, i) => (
          <div key={i} className={l.kind === 'in' ? 'term-line term-in' : 'term-line term-out'}>
            {l.kind === 'in' && <span className="term-prompt">{PROMPT} </span>}
            <span className={l.color ? `term-${l.color}` : undefined}>{l.text}</span>
          </div>
        ))}

        <div className="term-line term-inputline">
          <span className="term-prompt">{PROMPT} </span>
          <input
            ref={inputRef}
            className="term-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKeyDown}
            autoFocus={!compact}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            disabled={demoing}
            aria-label="Comando do terminal"
          />
        </div>
      </div>

      <div className="terminal-toolbar">
        <div className="terminal-chips">
          {finalChips.map((c) => (
            <button key={c} className="chip" onClick={() => run(c)} disabled={demoing}>
              {c}
            </button>
          ))}
        </div>
        {!hideDemo && (
          <button className="btn demo-btn" onClick={runDemo} disabled={demoing}>
            {demoing ? 'Rodando…' : '▶ Rodar demonstração'}
          </button>
        )}
      </div>
    </div>
  )
}

export default function Terminal({ onBack }: { onBack: () => void }) {
  return (
    <div className="terminal-page">
      <header className="glossary-header">
        <button className="btn-ghost" onClick={onBack}>
          ← Início
        </button>
        <h1>Terminal</h1>
        <span className="glossary-subtitle">
          Um shell simulado — experimente comandos reais do LibreMesh
        </span>
      </header>
      <TerminalWindow />
    </div>
  )
}
