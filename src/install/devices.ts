// Aparelhos do assistente. Para publicar um passo a passo novo, crie a ficha e ligue-a em `guide`.
import type { Device } from './types'
import { archerC7v2, archerC7v5 } from './archer-c7'
import { wdr3500 } from './wdr3500'

export const devices: Device[] = [
  {
    id: 'archer-c7-v5',
    name: 'TP-Link Archer C7',
    versions: 'v5',
    difficulty: 'facil',
    memory: '16 MB de flash · 128 MB de RAM',
    summary: 'Tem a memória que o LibreMesh recomenda e portas de rede rápidas (gigabit).',
    notes: [],
    tested: false,
    guide: archerC7v5,
  },
  {
    id: 'archer-c7-v2',
    name: 'TP-Link Archer C7',
    versions: 'v2',
    difficulty: 'facil',
    memory: '16 MB de flash · 128 MB de RAM',
    summary: 'Tão capaz quanto o v5. Aqui é preciso escolher o arquivo da região certa.',
    notes: [],
    tested: false,
    guide: archerC7v2,
  },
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
    id: 'archer-c6-v3',
    name: 'TP-Link Archer C6',
    versions: 'v3',
    difficulty: 'facil',
    memory: '16 MB de flash · 128 MB de RAM',
    summary: 'Boa memória, Wi-Fi nas duas faixas e portas gigabit.',
    notes: [
      'O arquivo factory entra pela página da TP-Link, como no Archer C7.',
      'A recuperação é diferente da dos outros TP-Link desta lista, e ainda vamos descrevê-la.',
      'As versões do C6 são aparelhos diferentes por dentro. Confira a etiqueta.',
    ],
    tested: false,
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
    id: 'gl-ar300m16',
    name: 'GL.iNet GL-AR300M16',
    versions: 'M16',
    difficulty: 'media',
    memory: '16 MB de flash · 128 MB de RAM',
    summary: 'Pequeno e já vem com uma versão do OpenWrt feita pelo fabricante.',
    notes: [
      'Só tem Wi-Fi de 2,4 GHz. A mesma faixa serve às pessoas e à mesh, o que deixa a rede mais lenta.',
      'Há outros AR300M com memória diferente, que usam outro arquivo.',
    ],
    tested: false,
  },
  {
    id: 'ubiquiti-m',
    name: 'Ubiquiti Rocket M e NanoStation M',
    versions: 'Rocket M (XM e XW) e NanoStation M (XW)',
    difficulty: 'media',
    memory: '8 MB de flash · pouca RAM',
    summary: 'Antenas para uso externo, boas para ligar pontos distantes.',
    notes: [
      'Têm pouca memória: servem para enlaces, não como roteador completo.',
      'Não encontramos imagem do OpenWrt atual para a NanoStation M antiga (XM).',
    ],
    tested: false,
  },
  {
    id: 'openwrt-one',
    name: 'OpenWrt One',
    versions: 'única',
    difficulty: 'facil',
    memory: '1 GB de RAM',
    summary: 'Feito para o próprio projeto OpenWrt, que já vem instalado.',
    notes: [
      'Usa um chip da mesma família do AX3000T, em que há um [problema aberto](https://github.com/openwrt/openwrt/issues/18703) de mesh muito lenta. Precisamos testar antes de recomendar.',
    ],
    tested: false,
  },
  {
    id: 'tuf-ax6000',
    name: 'ASUS TUF-AX6000',
    versions: 'única',
    difficulty: 'dificil',
    memory: 'bem acima do recomendado',
    summary: 'Potente e mais caro, para pontos com muita gente.',
    notes: [
      'Usa um chip da mesma família do AX3000T, em que há um [problema aberto](https://github.com/openwrt/openwrt/issues/18703) de mesh muito lenta. Precisamos testar antes de recomendar.',
    ],
    tested: false,
  },
  {
    id: 'ax3000t',
    name: 'Xiaomi AX3000T',
    versions: 'RD03 e RD23',
    difficulty: 'dificil',
    memory: '128 MB de flash · 256 MB de RAM',
    summary: 'Potente e com Wi-Fi 6. É preciso liberar o acesso antes de instalar.',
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
