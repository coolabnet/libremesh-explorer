// TP-Link Archer C7 v5 e v2. Fontes no OpenWrt: commit 8471944 (v5, instalação e TFTP), commit fa0096f
// (v2, arquivos por região) e a página do aparelho (v2, nome e endereços da recuperação).
import { tpLinkGuide } from './tplink'

const common = {
  model: 'Archer C7',
  memory: '16 MB de flash e 128 MB de RAM',
  target: 'ath79/generic',
  ports: { lan: 'uma das portas **LAN** (Ethernet)', wan: '**porta da internet (WAN)**' },
}

export const archerC7v5 = tpLinkGuide({
  ...common,
  version: 'v5',
  versionHint: 'v5, em qualquer variação: 5.0, 5.20…',
  lookalikes: 'As outras versões do Archer C7 e o **Archer A7** são parecidos, mas usam outros arquivos.',
  id: 'tplink_archer-c7-v5',
  menu: '**Advanced → System Tools → Firmware Upgrade** (Avançado → Ferramentas do sistema → Atualização de firmware)',
  login: 'No primeiro acesso, ele pode pedir que você crie uma senha.',
  recovery: { file: 'ArcherC7v5_tp_recovery.bin', address: '`192.168.0.66`', button: '**Reset**' },
  refusal: 'Confira de novo se a etiqueta diz mesmo v5: o arquivo de outra versão do C7 é recusado.',
  other: { name: 'Archer A7', file: 'archer-a7-v5-squashfs-factory.bin' },
})

export const archerC7v2 = tpLinkGuide({
  ...common,
  version: 'v2',
  versionHint: 'v2, em qualquer variação: 2.0, 2.1…',
  lookalikes: 'As outras versões do Archer C7 e o **Archer C5** são parecidos, mas usam outros arquivos.',
  id: 'tplink_archer-c7-v2',
  factorySuffix: 'factory-us.bin',
  factoryEnding: '`factory-us.bin` ou `factory-eu.bin`',
  factoryChoice:
    'a imagem **factory** da região do seu roteador: `factory-us.bin` se a etiqueta ou a página dele disser **US**, `factory-eu.bin` se disser **EU**. O arquivo sem região (`factory.bin`) só costuma servir em firmware de fábrica muito antigo. Nos exemplos desta ficha usamos o US',
  factoryCheck: 'A região do arquivo factory (**US** ou **EU**) é a mesma do meu roteador.',
  menu: '**System Tools → Firmware Upgrade** (Ferramentas do sistema → Atualização de firmware)',
  login: 'O usuário e a senha de fábrica também estão nela.',
  recovery: {
    file: 'ArcherC7v2_tp_recovery.bin',
    address: '`192.168.0.66` (se o roteador não pedir o arquivo, tente `192.168.1.66`, usado por aparelhos mais antigos)',
    button: '**WPS/Reset**',
  },
  refusal:
    'No C7 v2, o motivo mais comum é a **região**: um firmware de fábrica US só aceita arquivo US, e um EU só aceita EU. Se a etiqueta não disser a região, ou disser outra, peça ajuda antes de tentar.',
  other: { name: 'Archer C5', file: 'archer-c5-v1-squashfs-factory.bin' },
})
