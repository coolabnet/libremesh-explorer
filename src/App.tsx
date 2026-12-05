import { useEffect, useState } from 'react'
import Glossary from './components/Glossary'
import Home from './components/Home'
import LessonShell from './components/LessonShell'
import { getLesson, lessons } from './lessons/registry'

type View = { name: 'home' } | { name: 'lesson'; id: string } | { name: 'glossary' }

function parseHash(): View {
  const h = window.location.hash
  if (h.startsWith('#/glossario')) return { name: 'glossary' }
  const m = h.match(/^#\/licao\/([^/]+)$/)
  if (m) return { name: 'lesson', id: decodeURIComponent(m[1]) }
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
    if (!lesson) return <Home lessons={lessons} onOpen={(id) => go(`#/licao/${id}`)} />
    return <LessonShell lesson={lesson} onExit={() => go('#/')} />
  }

  if (view.name === 'glossary') return <Glossary onBack={() => go('#/')} />

  return <Home lessons={lessons} onOpen={(id) => go(`#/licao/${id}`)} />
}
