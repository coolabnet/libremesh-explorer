import type { ReactNode } from 'react'
import type { Rich } from '../install/types'

const TOKEN = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/

/** Desenha `código`, **destaque** e [links](endereço); o resto sai como texto comum. */
export default function RichText({ children }: { children: Rich }) {
  return <>{children.split(TOKEN).map((part, i) => draw(part, i))}</>
}

function draw(part: string, key: number): ReactNode {
  if (part.startsWith('`')) return <code key={key}>{part.slice(1, -1)}</code>
  if (part.startsWith('**')) return <strong key={key}>{part.slice(2, -2)}</strong>
  const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/)
  if (!link) return part
  const [, label, href] = link
  if (href.startsWith('#')) {
    return (
      <a key={key} href={href}>
        {label}
      </a>
    )
  }
  return (
    <a key={key} href={href} target="_blank" rel="noreferrer">
      {label}
    </a>
  )
}
