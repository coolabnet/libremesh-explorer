// TP-Link TL-WDR3500 v1. Fontes: commit fbbb4eb do OpenWrt (instalação e TFTP) e a wiki da Coolab.
import { tpLinkGuide } from './tplink'

export const wdr3500 = tpLinkGuide({
  model: 'TL-WDR3500',
  version: 'v1',
  modelHint: 'TL-WDR3500 (a etiqueta pode dizer “N600”)',
  versionHint: 'v1, em qualquer variação: 1.0, 1.1…',
  memory: '8 MB de flash e 128 MB de RAM',
  lookalikes: 'Os modelos WDR3600 e WDR4300 são parecidos, mas usam outros arquivos.',
  target: 'ath79/generic',
  id: 'tplink_tl-wdr3500-v1',
  ports: { lan: 'uma das portas **LAN** (amarelas)', wan: '**porta azul (WAN)**' },
  menu: '**System Tools → Firmware Upgrade** (Ferramentas do sistema → Atualização de firmware)',
  login: 'O usuário e a senha de fábrica também estão nela.',
  recovery: { file: 'wdr3500v1_tp_recovery.bin', address: '`192.168.0.66`', button: '**Reset**' },
  refusal:
    'A [wiki da Coolab](https://coolabnet.github.io/wiki/como-criar-uma-rede-mesh/) conta que alguns WDR3500 só aceitaram a troca depois de voltar a um firmware de fábrica mais antigo. Os links de lá são antigos: peça ajuda antes de usar.',
  other: { name: 'WDR4300', file: 'tl-wdr4300-v1-squashfs-factory.bin' },
})
