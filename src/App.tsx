import { useEffect, useState } from 'react'
import Glossary from './components/Glossary'
import Home from './components/Home'
import LessonShell from './components/LessonShell'
import Terminal from './components/Terminal'
import { fundamentos, getLesson, lessons } from './lessons/registry'

type View =
  | { name: 'home' }
  | { name: 'lesson'; id: string; step?: number }
  | { name: 'glossary' }
  | { name: 'terminal' }

function parseHash(): View {
  const h = window.location.hash
  if (h.startsWith('#/glossario')) return { name: 'glossary' }
  if (h.startsWith('#/terminal')) return { name: 'terminal' }
  const m = h.match(/^#\/licao\/([^/]+)(?:\/(\d+))?$/)
  if (m) return { name: 'lesson', id: decodeURIComponent(m[1]), step: m[2] ? Number(m[2]) - 1 : 0 }
  return { name: 'home' }
}

export default function App() {
  const [view, setView] = useState<View>(parseHash)

  useEffect(() => {
    const onHash = () => setView(parseHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (hash: string) => {
    window.location.hash = hash
  }

  if (view.name === 'lesson') {
    const lesson = getLesson(view.id)
    if (!lesson) return <Home lessons={lessons} fundamentos={fundamentos} onOpen={(id) => go(`#/licao/${id}`)} />
    return <LessonShell lesson={lesson} initialStep={view.step} onExit={() => go('#/')} />
  }

  if (view.name === 'glossary') return <Glossary onBack={() => go('#/')} />
  if (view.name === 'terminal') return <Terminal onBack={() => go('#/')} />

  return <Home lessons={lessons} fundamentos={fundamentos} onOpen={(id) => go(`#/licao/${id}`)} />
}
