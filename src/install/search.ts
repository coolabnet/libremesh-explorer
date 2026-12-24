import type { Device } from './types'

const IGNORED = new Set(['', 'v', 'ver', 'versao', 'version', 'modelo', 'model', 'e', 'com'])

/** "Ver: 5.0" → ["5.0"]; o "v" antes do número não conta */
const words = (text: string) =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .split(/[^a-z0-9.]+/)
    .map((w) => w.replace(/^v(?=\d)/, '').replace(/^\.+|\.+$/g, ''))
    .filter((w) => !IGNORED.has(w))

/**
 * Busca pelo que está na etiqueta: todas as palavras precisam bater com o começo de uma do aparelho.
 * Uma versão como 5.20 também bate com "v5", que vale para qualquer variação.
 */
export function searchDevices(devices: Device[], query: string): Device[] {
  const asked = words(query)
  return devices.filter((d) => {
    const own = words(`${d.name} ${d.versions} ${d.aliases ?? ''}`)
    return asked.every((q) => own.some((w) => w.startsWith(q) || (/^\d+$/.test(w) && q.startsWith(`${w}.`))))
  })
}
