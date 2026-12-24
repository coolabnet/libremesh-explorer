// Aparelhos do assistente. Para publicar um passo a passo novo, crie a ficha e ligue-a em `guide`.
import type { Device } from './types'
import { wdr3500 } from './wdr3500'

export const devices: Device[] = [
  {
    id: 'wdr3500',
    name: 'TP-Link TL-WDR3500',
    versions: 'v1',
    difficulty: 'facil',
    memory: '8 MB de flash · 128 MB de RAM',
    summary: 'Muito usado em redes comunitárias. Saiu do mercado, mas ainda se acha usado.',
    notes: [],
    tested: false,
    guide: wdr3500,
  },
  {
    id: 'archer-c50',
    name: 'TP-Link Archer C50',
    versions: 'v1, v3, v4 e v6',
    difficulty: 'media',
    memory: '8 MB de flash · 64 MB de RAM (v3, v4 e v6)',
    summary: 'Fácil de achar, mas com pouca memória. O jeito de instalar muda conforme a versão.',
    notes: [
      'Tem menos memória do que o LibreMesh recomenda (16 MB de flash e 128 MB de RAM). Só deve comportar a versão reduzida.',
      '**A versão da etiqueta decide tudo.** O OpenWrt tem imagens para v1, v3, v4 e v6. Não encontramos para a v5, e a v6 “ES” não é suportada.',
      'Na v4 e na v6, **não envie o arquivo sysupgrade pela página da TP-Link**: há relatos de aparelhos inutilizados assim.',
    ],
    tested: false,
  },
  {
    id: 'ax3000t',
    name: 'Xiaomi AX3000T',
    versions: 'RD03 e RD23',
    difficulty: 'dificil',
    memory: '128 MB de flash · 256 MB de RAM',
    summary: 'O mais potente dos três, com Wi-Fi 6. É preciso liberar o acesso antes de instalar.',
    notes: [
      'O jeito de liberar o acesso depende da versão do firmware de fábrica. **Não atualize o aparelho pela página da Xiaomi** antes de saber qual serve.',
      'A variante **RD03v2** usa outro processador e não é suportada.',
      'Há um [problema aberto no OpenWrt](https://github.com/openwrt/openwrt/issues/18703) que, em alguns casos, deixa a rede mesh muito lenta neste aparelho. Vamos testar antes de recomendar.',
    ],
    tested: false,
  },
]

export const getDevice = (id: string) => devices.find((d) => d.id === id)

export const DIFFICULTY: Record<Device['difficulty'], string> = {
  facil: 'Fácil',
  media: 'Média',
  dificil: 'Difícil',
}
