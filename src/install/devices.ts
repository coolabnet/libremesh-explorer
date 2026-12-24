// Aparelhos do assistente. Para publicar um passo a passo novo, crie a ficha e ligue-a em `guide`.
import type { Device } from './types'
import { archerC6v3 } from './archer-c6'
import { archerC7v2, archerC7v5 } from './archer-c7'
import { ax3000t } from './ax3000t'
import { wdr3500 } from './wdr3500'

export const devices: Device[] = [
  {
    id: 'ax3000t',
    name: 'Xiaomi AX3000T',
    versions: 'RD03 e RD23, já com OpenWrt',
    difficulty: 'dificil',
    why: 'A página da Xiaomi não aceita o OpenWrt: é preciso liberar o acesso e gravar por comandos. Com o OpenWrt já instalado, o resto é simples.',
    memory: '128 MB de flash · 256 MB de RAM',
    wifi: 'Wi-Fi 6 · 2,4 e 5 GHz',
    bestFor: 'Casa ou sede com muita gente',
    aliases: 'AX3000',
    summary: 'Potente e com Wi-Fi 6. Por enquanto, a ficha só vai do OpenWrt ao LibreMesh.',
    notes: [],
    tested: false,
    guide: ax3000t,
  },
  {
    id: 'archer-c7-v5',
    name: 'TP-Link Archer C7',
    versions: 'v5',
    difficulty: 'facil',
    why: 'A página da TP-Link aceita o arquivo pronto do OpenWrt.',
    memory: '16 MB de flash · 128 MB de RAM',
    wifi: 'Wi-Fi 5 · 2,4 e 5 GHz',
    bestFor: 'Nó completo da rede',
    aliases: 'AC1750',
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
    why: 'A página da TP-Link aceita o arquivo pronto do OpenWrt, desde que seja o da mesma região.',
    memory: '16 MB de flash · 128 MB de RAM',
    wifi: 'Wi-Fi 5 · 2,4 e 5 GHz',
    bestFor: 'Nó completo da rede',
    aliases: 'AC1750',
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
    why: 'A página da TP-Link aceita o arquivo pronto do OpenWrt.',
    memory: '8 MB de flash · 128 MB de RAM',
    wifi: 'Wi-Fi 4 · 2,4 e 5 GHz',
    bestFor: 'Reaproveitar um aparelho usado',
    aliases: 'N600',
    summary: 'Muito usado em redes comunitárias. Saiu do mercado, mas ainda se acha usado.',
    notes: [],
    tested: false,
    guide: wdr3500,
  },
  {
    id: 'archer-c6-v3',
    name: 'TP-Link Archer C6',
    versions: 'v3 (3.0 BR e 3.20)',
    difficulty: 'facil',
    why: 'A página da TP-Link aceita o arquivo pronto do OpenWrt.',
    memory: '16 MB de flash · 128 MB de RAM',
    wifi: 'Wi-Fi 5 · 2,4 e 5 GHz',
    bestFor: 'Nó completo da rede',
    aliases: 'AC1200',
    summary: 'Boa memória, Wi-Fi nas duas faixas e portas gigabit. As outras versões do C6 não servem.',
    notes: [],
    tested: false,
    guide: archerC6v3,
  },
  {
    id: 'archer-c50',
    name: 'TP-Link Archer C50',
    versions: 'v1, v3, v4 e v6',
    difficulty: 'media',
    why: 'Na v4 e na v6, não há arquivo pronto: é preciso montar um, juntando partes do firmware da TP-Link e do OpenWrt.',
    memory: '8 MB de flash · 64 MB de RAM (v3, v4 e v6)',
    wifi: 'Wi-Fi 5 · 2,4 e 5 GHz',
    bestFor: 'Ponto simples, com poucas pessoas',
    aliases: 'AC1200',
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
    why: 'Usa a página de recuperação do aparelho, que abre ao ligá-lo de um jeito especial, ou uma gravação forçada.',
    memory: '16 MB de flash · 128 MB de RAM',
    wifi: 'Wi-Fi 4 · só 2,4 GHz',
    bestFor: 'Estudo e testes',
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
    why: 'O firmware de fábrica mais novo só aceita arquivos assinados pela Ubiquiti. Pode ser preciso voltar a uma versão antiga e gravar por TFTP.',
    memory: '8 MB de flash · pouca RAM',
    wifi: 'Wi-Fi 4 · uma faixa, conforme o modelo',
    bestFor: 'Ligar pontos distantes',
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
    why: 'Já vem com o OpenWrt: não há firmware de fábrica para trocar.',
    memory: '1 GB de RAM',
    wifi: 'Wi-Fi 6 · 2,4 e 5 GHz',
    bestFor: 'Desenvolvimento e testes',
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
    why: 'O caminho documentado no OpenWrt usa um cabo serial, encaixado pelos furos da caixa, e comandos.',
    memory: '256 MB de flash · 512 MB de RAM',
    wifi: 'Wi-Fi 6 · 2,4 e 5 GHz',
    bestFor: 'Ponto com muita gente',
    aliases: 'AX6000',
    summary: 'Potente e mais caro, para pontos com muita gente.',
    notes: [
      'Usa um chip da mesma família do AX3000T, em que há um [problema aberto](https://github.com/openwrt/openwrt/issues/18703) de mesh muito lenta. Precisamos testar antes de recomendar.',
    ],
    tested: false,
  },
]

/** modelos com passo a passo, sem repetir versões do mesmo */
export const guidedModels = [...new Set(devices.filter((d) => d.guide).map((d) => d.name))]

export const getDevice = (id: string) => devices.find((d) => d.id === id)

export const DIFFICULTY: Record<Device['difficulty'], string> = {
  facil: 'Fácil',
  media: 'Média',
  dificil: 'Difícil',
}

/** Critério dos níveis: o que é preciso para tirar o firmware de fábrica. Não mede a qualidade do aparelho. */
export const LEVELS: { id: Device['difficulty']; what: string; need: string }[] = [
  {
    id: 'facil',
    what: 'A própria página do fabricante aceita o arquivo pronto do OpenWrt, ou o aparelho já vem com ele.',
    need: 'navegador e cabo de rede.',
  },
  {
    id: 'media',
    what: 'A página do fabricante não aceita o arquivo pronto. É preciso preparar um arquivo ou usar o modo de recuperação do aparelho.',
    need: 'navegador, cabo de rede e, conforme o aparelho, um servidor TFTP no computador ou alguns comandos.',
  },
  {
    id: 'dificil',
    what: 'O fabricante bloqueia a troca. É preciso liberar o acesso antes, por comandos ou por um cabo ligado à placa.',
    need: 'prática com o terminal e, em alguns casos, um adaptador serial. Um erro é mais difícil de desfazer.',
  },
]
