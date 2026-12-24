// Regras do avanço no assistente: uma etapa só abre quando as anteriores estão completas.
import type { Guide, Stage } from './types'

export const checkKey = (stage: Stage, checkId: string) => `${stage.id}/${checkId}`

export const isStageDone = (stage: Stage, marked: string[]) =>
  stage.checks.every((c) => marked.includes(checkKey(stage, c.id)))

/** Índice da etapa mais adiantada que já pode ser aberta. */
export function lastOpenStage(guide: Guide, marked: string[]): number {
  const pending = guide.stages.findIndex((s) => !isStageDone(s, marked))
  return pending === -1 ? guide.stages.length - 1 : pending
}

export const isGuideDone = (guide: Guide, marked: string[]) => guide.stages.every((s) => isStageDone(s, marked))
