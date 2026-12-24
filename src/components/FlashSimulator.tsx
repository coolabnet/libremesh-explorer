import { useEffect, useState } from 'react'
import type { SimulatorScene } from '../install/types'

type FileKind = 'factory' | 'sysupgrade' | 'outro-modelo'

const FILES: { kind: FileKind; name: string }[] = [
  { kind: 'outro-modelo', name: 'tl-wdr4300-v1-squashfs-factory.bin' },
  { kind: 'sysupgrade', name: 'tl-wdr3500-v1-squashfs-sysupgrade.bin' },
  { kind: 'factory', name: 'tl-wdr3500-v1-squashfs-factory.bin' },
]

const SCENES: Record<SimulatorScene, { title: string; address: string; right: FileKind; button: string }> = {
  fabrica: {
    title: 'TP-Link · Firmware Upgrade',
    address: 'http://192.168.0.1',
    right: 'factory',
    button: 'Upgrade',
  },
  openwrt: {
    title: 'OpenWrt · Flash new firmware image',
    address: 'http://192.168.1.1',
    right: 'sysupgrade',
    button: 'Continue',
  },
}

const OTHER_MODEL =
  'Este arquivo é do WDR4300. Num roteador de verdade, ele poderia ser recusado ou, pior, gravado e inutilizar o aparelho. Leia o modelo no nome do arquivo.'

const WRONG: Record<SimulatorScene, Partial<Record<FileKind, string>>> = {
  fabrica: {
    'outro-modelo': OTHER_MODEL,
    sysupgrade:
      'O sysupgrade é para quem já tem OpenWrt. Este roteador ainda está com o firmware de fábrica, então o certo é o factory.',
  },
  openwrt: {
    'outro-modelo': OTHER_MODEL,
    factory: 'O factory é só para sair do firmware de fábrica. Este roteador já tem OpenWrt, então o certo é o sysupgrade.',
  },
}

const KEEP_SETTINGS =
  'O arquivo está certo, mas a opção de manter as configurações ficou marcada. As do OpenWrt atrapalhariam as do LibreMesh: desmarque.'

type Phase = 'escolher' | 'gravando' | 'pronto' | 'interrompido'

/** Página de atualização de mentira, para treinar a escolha do arquivo e a espera. */
export default function FlashSimulator({ scene }: { scene: SimulatorScene }) {
  const { title, address, right, button } = SCENES[scene]
  const [file, setFile] = useState<FileKind | null>(null)
  const [keep, setKeep] = useState(true)
  const [error, setError] = useState('')
  const [phase, setPhase] = useState<Phase>('escolher')
  const [percent, setPercent] = useState(0)

  useEffect(() => {
    if (phase !== 'gravando') return
    const timer = setInterval(() => setPercent((p) => Math.min(100, p + 4)), 200)
    return () => clearInterval(timer)
  }, [phase])

  useEffect(() => {
    if (phase === 'gravando' && percent === 100) setPhase('pronto')
  }, [phase, percent])

  const send = () => {
    if (!file) return setError('Escolha um arquivo primeiro.')
    const wrong = file === right ? '' : (WRONG[scene][file] ?? '')
    if (wrong) return setError(wrong)
    if (scene === 'openwrt' && keep) return setError(KEEP_SETTINGS)
    setError('')
    setPercent(0)
    setPhase('gravando')
  }

  const restart = () => {
    setFile(null)
    setKeep(true)
    setError('')
    setPhase('escolher')
  }

  return (
    <div className="sim no-print" role="group" aria-label="Simulador de gravação do firmware">
      <div className="sim-bar">
        <span className="sim-tag">Treine antes: aqui nada estraga</span>
        <code>{address}</code>
      </div>
      <div className="sim-page">
        <strong className="sim-title">{title}</strong>

        {phase === 'escolher' && (
          <>
            <fieldset className="sim-files">
              <legend>Qual arquivo enviar?</legend>
              {FILES.map((f) => (
                <label key={f.kind} className={file === f.kind ? 'option selected' : 'option'}>
                  <input
                    type="radio"
                    name={`arquivo-${scene}`}
                    checked={file === f.kind}
                    onChange={() => {
                      setFile(f.kind)
                      setError('')
                    }}
                  />
                  <code>{f.name}</code>
                </label>
              ))}
            </fieldset>
            {scene === 'openwrt' && (
              <label className="sim-keep">
                <input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} />
                Keep settings (manter as configurações)
              </label>
            )}
            <button type="button" className="btn btn-primary" onClick={send}>
              {button}
            </button>
          </>
        )}

        {phase === 'gravando' && (
          <>
            <p>Gravando… a página parece parada, e isso é normal.</p>
            <div className="progress" role="progressbar" aria-label="Gravação" aria-valuenow={percent}>
              <span style={{ width: `${percent}%` }} />
            </div>
            <button type="button" className="btn" onClick={() => setPhase('interrompido')}>
              🔌 Tirar da tomada
            </button>
          </>
        )}

        {/* sempre presente, para o leitor de tela anunciar o resultado */}
        <div role="status">
          {error && <p className="feedback feedback-bad">{error}</p>}
          {phase === 'pronto' && (
            <p className="feedback feedback-ok">
              ✓ Isso mesmo: arquivo certo e paciência até o fim. O roteador reinicia já com{' '}
              {scene === 'fabrica' ? 'o OpenWrt' : 'o LibreMesh'}.
            </p>
          )}
          {phase === 'interrompido' && (
            <p className="feedback feedback-bad">
              O firmware ficou pela metade, e o roteador não liga mais direito. Na vida real, seria preciso a
              recuperação por TFTP. Ainda bem que era treino!
            </p>
          )}
        </div>
        {(phase === 'pronto' || phase === 'interrompido') && (
          <button type="button" className="btn" onClick={restart}>
            Treinar de novo
          </button>
        )}
      </div>
    </div>
  )
}
