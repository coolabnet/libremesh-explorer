import { useEffect, useState } from 'react'
import Certificate from './components/Certificate'
import Challenges from './components/Challenges'
import Exam from './components/Exam'
import Glossary from './components/Glossary'
import Home from './components/Home'
import { InstallGuide, InstallHome } from './components/Install'
import LessonShell from './components/LessonShell'
import Terminal from './components/Terminal'
import { getTrack, trackOfLesson, tracks, type Track } from './courses'
import { getDevice } from './install/devices'
import type { Device } from './install/types'
import { getLesson } from './lessons/registry'
import type { Lesson } from './lessons/types'

type View =
  | { name: 'home'; track: Track }
  | { name: 'lesson'; lesson: Lesson; step?: number }
  | { name: 'challenges'; lesson: Lesson }
  | { name: 'exam'; track: Track }
  | { name: 'certificate'; track: Track }
  | { name: 'glossary' }
  | { name: 'terminal' }
  | { name: 'install'; device?: Device; page?: string }

function parseHash(): View {
  const [page, id = '', extra] = window.location.hash.replace(/^#\/?/, '').split('/')
  const lesson = getLesson(id)
  const track = getTrack(id)

  if (page === 'glossario') return { name: 'glossary' }
  if (page === 'terminal') return { name: 'terminal' }
  if (page === 'instalar') return { name: 'install', device: getDevice(id), page: extra }
  if (page === 'licao' && lesson) {
    if (extra === 'desafios') return { name: 'challenges', lesson }
    return { name: 'lesson', lesson, step: extra ? Number(extra) - 1 : undefined }
  }
  if (page === 'prova' && track) return { name: 'exam', track }
  if (page === 'certificado' && track) return { name: 'certificate', track }
  return { name: 'home', track: track ?? tracks[0] }
}

const SITE = 'LibreMesh Explorer'

function titleOf(view: View): string {
  switch (view.name) {
    case 'lesson':
      return `${view.lesson.title} · ${SITE}`
    case 'challenges':
      return `Desafios: ${view.lesson.title} · ${SITE}`
    case 'exam':
      return `Prova final: ${view.track.title} · ${SITE}`
    case 'certificate':
      return `Certificado: ${view.track.title} · ${SITE}`
    case 'glossary':
      return `Glossário · ${SITE}`
    case 'terminal':
      return `Terminal · ${SITE}`
    case 'install':
      return `${view.device ? `Instalar: ${view.device.name}` : 'Instalar no meu roteador'} · ${SITE}`
    default:
      return `${SITE} · Entenda como funciona uma rede mesh comunitária`
  }
}

export default function App() {
  const [view, setView] = useState<View>(parseHash)

  useEffect(() => {
    const onHash = () => {
      const next = parseHash()
      setView(next)
      // trocar de trilha na página inicial não deve pular a tela
      if (next.name !== 'home') window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // o leitor de tela anuncia o título, e o histórico do navegador fica legível
  useEffect(() => {
    document.title = titleOf(view)
  }, [view])

  const go = (hash: string) => {
    window.location.hash = hash
  }

  switch (view.name) {
    case 'lesson':
      return (
        <LessonShell
          key={`${view.lesson.id}/${view.step}`}
          lesson={view.lesson}
          initialStep={view.step}
          onExit={() => go(`#/trilha/${trackOfLesson(view.lesson.id).id}`)}
          onFinish={() => go(`#/licao/${view.lesson.id}/desafios`)}
        />
      )
    case 'challenges':
      return <Challenges key={view.lesson.id} lesson={view.lesson} />
    case 'exam':
      return <Exam key={view.track.id} track={view.track} />
    case 'certificate':
      return <Certificate track={view.track} />
    case 'glossary':
      return <Glossary onBack={() => go('#/')} />
    case 'terminal':
      return <Terminal onBack={() => go('#/')} />
    case 'install':
      return view.device?.guide ? (
        <InstallGuide key={view.device.id} device={view.device} guide={view.device.guide} page={view.page} />
      ) : (
        <InstallHome />
      )
    default:
      return <Home track={view.track} />
  }
}
