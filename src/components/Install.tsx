import { useEffect, useRef, useState } from 'react'
import { DIFFICULTY, LEVELS, devices } from '../install/devices'
import { checkKey, isGuideDone, isStageDone, lastOpenStage } from '../install/progress'
import { searchDevices } from '../install/search'
import type { Block, Device, Guide, Stage } from '../install/types'
import { restartInstall, toggleCheck, useProgress } from '../progress'
import FlashSimulator from './FlashSimulator'
import ProgressBar from './ProgressBar'
import RichText from './RichText'

/** Escolha do aparelho. */
export function InstallHome() {
  const { install } = useProgress()
  const [query, setQuery] = useState('')
  const found = searchDevices(devices, query)
  const ready = found.filter((d) => d.guide)
  const soon = found.filter((d) => !d.guide)
  return (
    <div className="study study-wide">
      <header className="study-header">
        <a className="btn-ghost" href="#/">
          ← Início
        </a>
        <h1>Instalar no meu roteador</h1>
      </header>
      <main>
        <p className="study-intro">
          Um passo a passo para trocar o firmware do roteador pelo LibreMesh. Cada etapa só abre depois que a anterior
          foi conferida, porque pular uma delas pode deixar o aparelho sem funcionar.
        </p>
        <p className="study-intro">
          Olhe a <strong>etiqueta embaixo do roteador</strong>: o modelo e a versão precisam ser os da ficha.
        </p>
        <div className="glossary-search">
          <input
            type="search"
            aria-label="Buscar pelo modelo da etiqueta"
            placeholder="Digite o modelo da etiqueta: Archer C7, RD23…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <p className="sr-only" role="status">
            {query.trim() && (found.length === 1 ? '1 aparelho encontrado' : `${found.length} aparelhos encontrados`)}
          </p>
        </div>
        {found.length === 0 && (
          <p className="feedback feedback-bad">
            <strong>Este modelo ou esta versão não está na nossa lista.</strong> Não use a ficha de um parecido: veja
            abaixo como procurar o seu.
          </p>
        )}
        {found.length > 0 && <CompareTable list={found} />}
        <Levels />
        {ready.length > 0 && (
          <>
            <h2 className="install-group">Com passo a passo</h2>
            <div className="lessons">
              {ready.map((d) => (
                <DeviceCard key={d.id} device={d} marked={install[d.id] ?? []} />
              ))}
            </div>
          </>
        )}
        {soon.length > 0 && (
          <>
            <h2 className="install-group">Em preparo</h2>
            <div className="lessons">
              {soon.map((d) => (
                <DeviceCard key={d.id} device={d} marked={[]} />
              ))}
            </div>
          </>
        )}
        <section className="challenge install-other">
          <h2>Meu roteador é outro</h2>
          <p>
            Procure o modelo e a versão exatos na{' '}
            <a href="https://openwrt.org/toh/start" target="_blank" rel="noreferrer">
              lista de aparelhos do OpenWrt
            </a>
            . Para o LibreMesh, o recomendado é:
          </p>
          <ul>
            <li>16 MB de flash e 128 MB de RAM, ou mais;</li>
            <li>Wi-Fi de 2,4 GHz e de 5 GHz;</li>
            <li>uma página do aparelho no OpenWrt que explique como instalar.</li>
          </ul>
          <p>Se o seu modelo ou a versão não estiverem na lista, não tente com o arquivo de um parecido.</p>
        </section>
      </main>
    </div>
  )
}

function Levels() {
  return (
    <section>
      <h2 className="install-group">O que é uma instalação fácil, média ou difícil?</h2>
      <p className="study-intro">
        O nível mostra o que é preciso para <strong>tirar o firmware de fábrica</strong>. Ele não diz se o aparelho é
        bom, e em todos os níveis há algum risco.
      </p>
      <ul className="levels">
        {LEVELS.map((l) => (
          <li key={l.id}>
            <h3>
              <span className={`level level-${l.id}`}>{DIFFICULTY[l.id]}</span>
            </h3>
            <p>{l.what}</p>
            <p>
              <strong>Você precisa de:</strong> {l.need}
            </p>
            <p className="levels-devices">
              {devices
                .filter((d) => d.difficulty === l.id)
                .map((d) => d.name)
                .filter((name, i, all) => all.indexOf(name) === i)
                .join(', ')}
            </p>
          </li>
        ))}
      </ul>
    </section>
  )
}

const status = (d: Device) => (!d.guide ? 'Em preparo' : d.tested ? 'Testado' : 'Em teste')

function CompareTable({ list }: { list: Device[] }) {
  return (
    <>
      <h2 id="comparar">Comparar aparelhos</h2>
      <div className="compare" role="region" aria-labelledby="comparar" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th scope="col">Aparelho</th>
              <th scope="col">Passo a passo</th>
              <th scope="col">Bom para</th>
              <th scope="col">Wi-Fi</th>
              <th scope="col">Memória</th>
              <th scope="col">Instalação</th>
            </tr>
          </thead>
          <tbody>
            {list.map((d) => (
              <tr key={d.id}>
                <th scope="row">
                  {d.guide ? <a href={`#/instalar/${d.id}`}>{d.name}</a> : d.name}
                  <small>{d.versions}</small>
                </th>
                <td>
                  <span className={d.guide ? 'compare-status ready' : 'compare-status'}>{status(d)}</span>
                </td>
                <td>{d.bestFor}</td>
                <td>{d.wifi}</td>
                <td>{d.memory}</td>
                <td>
                  <span className={`level level-${d.difficulty}`}>{DIFFICULTY[d.difficulty]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="compare-note">
        <strong>Em teste:</strong> o passo a passo está pronto, mas ninguém o seguiu ainda num aparelho real. Para o
        LibreMesh, o recomendado é ter 16 MB de flash e 128 MB de RAM, ou mais.
      </p>
    </>
  )
}

function DeviceCard({ device, marked }: { device: Device; marked: string[] }) {
  const { guide } = device
  const body = (
    <>
      <div className="card-top">
        <span className={`level level-${device.difficulty}`}>
          Instalação {DIFFICULTY[device.difficulty].toLowerCase()}
        </span>
      </div>
      <h3>{device.name}</h3>
      <p className="card-subtitle">Versões: {device.versions}</p>
      <p className="card-blurb">
        {device.summary}
        <br />
        <small>{device.memory}</small>
      </p>
      <p className="card-why">
        <strong>Por que {DIFFICULTY[device.difficulty].toLowerCase()}?</strong> {device.why}
      </p>
    </>
  )
  if (!guide) {
    return (
      <article className="card install-soon">
        {body}
        <details>
          <summary>O que já sabemos</summary>
          <ul>
            {device.notes.map((n) => (
              <li key={n}>
                <RichText>{n}</RichText>
              </li>
            ))}
          </ul>
        </details>
      </article>
    )
  }
  const cta = isGuideDone(guide, marked) ? 'Rever' : marked.length > 0 ? 'Continuar' : 'Começar'
  return (
    <a className="card" href={`#/instalar/${device.id}`}>
      {body}
      <span className="card-cta">{cta} →</span>
    </a>
  )
}

/** Passo a passo de um aparelho; `page` é o número da etapa ou "ajuda". */
export function InstallGuide({ device, guide, page }: { device: Device; guide: Guide; page?: string }) {
  const { install } = useProgress()
  const marked = install[device.id] ?? []
  const open = lastOpenStage(guide, marked)
  const help = page === 'ajuda'
  const asked = page ? Math.trunc(Number(page)) - 1 : open
  // endereço de uma etapa ainda fechada leva à última que está aberta
  const index = Number.isFinite(asked) ? Math.max(0, Math.min(open, asked)) : open
  const stage = guide.stages[index]
  const base = `#/instalar/${device.id}`

  // fixa a etapa no endereço: sem isso, marcar o último item pularia sozinho para a seguinte
  const canonical = help ? 'ajuda' : String(index + 1)
  useEffect(() => {
    if (page !== canonical) window.location.replace(`${base}/${canonical}`)
  }, [page, base, canonical])

  const done = guide.stages.filter((s) => isStageDone(s, marked)).length

  // ao trocar de etapa, o foco vai para o título novo; na primeira tela, não
  const title = useRef<HTMLHeadingElement>(null)
  const shown = help ? 'ajuda' : stage.id
  const last = useRef(shown)
  useEffect(() => {
    if (last.current === shown) return
    last.current = shown
    title.current?.focus({ preventScroll: true })
  }, [shown])

  return (
    <div className="study install">
      <header className="study-header no-print">
        <a className="btn-ghost" href="#/instalar">
          ← Aparelhos
        </a>
        <h1>
          {device.name} {device.guide && device.versions}
        </h1>
      </header>

      {!device.tested && (
        <p className="feedback feedback-bad">
          <strong>Ficha em teste.</strong> Este passo a passo foi escrito a partir da documentação do OpenWrt, do
          LibreMesh e da Coolab, mas ainda não foi seguido num aparelho real. Se puder, faça com alguém experiente.
        </p>
      )}

      <div className="no-print">
        <div className="install-status">
          <span>
            {done} de {guide.stages.length} etapas concluídas
          </span>
          <button type="button" className="btn-link" onClick={() => window.print()}>
            Imprimir ou salvar em PDF
          </button>
        </div>
        <ProgressBar value={done} max={guide.stages.length} label="Etapas concluídas" />

        <nav aria-label="Etapas">
          <ol className="install-nav">
            {guide.stages.map((s, i) => (
              <li key={s.id}>
                {i <= open ? (
                  <a href={`${base}/${i + 1}`} aria-current={!help && i === index ? 'step' : undefined}>
                    <span aria-hidden="true">{isStageDone(s, marked) ? '✓' : i + 1}</span> {s.title}
                    {isStageDone(s, marked) && <span className="sr-only"> (concluída)</span>}
                  </a>
                ) : (
                  <span className="install-locked">
                    <span aria-hidden="true">🔒</span> {s.title}
                    <span className="sr-only"> (fechada)</span>
                  </span>
                )}
              </li>
            ))}
            <li>
              <a href={`${base}/ajuda`} aria-current={help ? 'page' : undefined}>
                <span aria-hidden="true">🛟</span> Deu errado?
              </a>
            </li>
          </ol>
        </nav>

        <main className="challenge">
          <h2 ref={title} tabIndex={-1}>
            {help ? 'Deu errado?' : `${index + 1}. ${stage.title}`}
          </h2>
          {help ? (
            <Help guide={guide} back={`${base}/${index + 1}`} />
          ) : (
            <>
              <p className="study-intro">{stage.goal}</p>
              <Blocks key={stage.id} blocks={stage.blocks} />
              <Checklist device={device} stage={stage} marked={marked} />
              <StageNav device={device} guide={guide} index={index} marked={marked} />
            </>
          )}
        </main>
      </div>

      <PrintVersion device={device} guide={guide} />
    </div>
  )
}

function Checklist({ device, stage, marked }: { device: Device; stage: Stage; marked: string[] }) {
  return (
    <fieldset className="install-checks">
      <legend>Antes de seguir, confira</legend>
      {stage.checks.map((c) => {
        const key = checkKey(stage, c.id)
        const checked = marked.includes(key)
        return (
          <label key={key} className={checked ? 'option selected' : 'option'}>
            <input type="checkbox" checked={checked} onChange={() => toggleCheck(device.id, key)} />
            <span>
              <RichText>{c.text}</RichText>
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

function StageNav({
  device,
  guide,
  index,
  marked,
}: {
  device: Device
  guide: Guide
  index: number
  marked: string[]
}) {
  const base = `#/instalar/${device.id}`
  const ready = isStageDone(guide.stages[index], marked)
  const isLast = index === guide.stages.length - 1
  return (
    <>
      {isLast && ready && (
        <div className="feedback feedback-ok" role="status">
          <p>
            <strong>🎉 Pronto! Seu roteador agora é um nó LibreMesh.</strong>
          </p>
          <button type="button" className="btn" onClick={() => {
            restartInstall(device.id)
            window.location.hash = `${base}/1`
          }}>
            Instalar em outro igual
          </button>
        </div>
      )}
      <div className="install-actions">
        {index > 0 && (
          <a className="btn" href={`${base}/${index}`}>
            ← Anterior
          </a>
        )}
        {!isLast && ready && (
          <a className="btn btn-primary" href={`${base}/${index + 2}`}>
            Próxima etapa →
          </a>
        )}
        {!ready && <span className="study-intro">Marque todos os itens para {isLast ? 'concluir' : 'abrir a próxima etapa'}.</span>}
      </div>
    </>
  )
}

function Help({ guide, back }: { guide: Guide; back: string }) {
  return (
    <>
      <p className="study-intro">Respire: na maioria dos casos, dá para recuperar. O que aconteceu?</p>
      {guide.troubles.map((t) => (
        <details key={t.id} className="install-trouble">
          <summary>{t.symptom}</summary>
          <Blocks blocks={t.blocks} />
        </details>
      ))}
      <div className="install-actions">
        <a className="btn" href={back}>
          ← Voltar à etapa
        </a>
      </div>
    </>
  )
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="install-blocks">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.kind) {
    case 'text':
      return (
        <p>
          <RichText>{block.text}</RichText>
        </p>
      )
    case 'warn':
      return (
        <p className="feedback feedback-bad">
          <span aria-hidden="true">⚠️ </span>
          <RichText>{block.text}</RichText>
        </p>
      )
    case 'steps':
    case 'list': {
      const List = block.kind === 'steps' ? 'ol' : 'ul'
      return (
        <List>
          {block.items.map((item) => (
            <li key={item}>
              <RichText>{item}</RichText>
            </li>
          ))}
        </List>
      )
    }
    case 'code':
      return (
        <pre className="install-code" tabIndex={0} aria-label={block.label}>
          <code>{block.lines.join('\n')}</code>
        </pre>
      )
    case 'facts':
      return (
        <dl className="install-facts">
          {block.rows.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <RichText>{value}</RichText>
              </dd>
            </div>
          ))}
        </dl>
      )
    case 'simulator':
      return <FlashSimulator scene={block.scene} files={block.files} />
  }
}

/** Tudo numa página só, para quem vai ficar sem internet. Só aparece na impressão. */
function PrintVersion({ device, guide }: { device: Device; guide: Guide }) {
  const printable = (blocks: Block[]) => blocks.filter((b) => b.kind !== 'simulator')
  return (
    <div className="print-only">
      <h1>
        Instalar o LibreMesh: {device.name} {device.versions}
      </h1>
      {guide.stages.map((s, i) => (
        <section key={s.id}>
          <h2>
            {i + 1}. {s.title}
          </h2>
          <Blocks blocks={printable(s.blocks)} />
          <ul className="print-checks">
            {s.checks.map((c) => (
              <li key={c.id}>
                ☐ <RichText>{c.text}</RichText>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Deu errado?</h2>
      {guide.troubles.map((t) => (
        <section key={t.id}>
          <h3>{t.symptom}</h3>
          <Blocks blocks={t.blocks} />
        </section>
      ))}
    </div>
  )
}
