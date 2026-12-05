import type { LinkSpec, PacketSpec } from '../types'

export const link = (
  id: string,
  from: string,
  to: string,
  kind: LinkSpec['kind'],
  label?: string,
): LinkSpec => ({ id, from, to, kind, label })

export const pkt = (
  id: string,
  route: string[],
  kind: PacketSpec['kind'],
  opts: Partial<PacketSpec> = {},
): PacketSpec => ({ id, route, kind, ...opts })
