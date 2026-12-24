import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f7Subredes: Lesson = {
  id: 'fund-subredes',
  order: 7,
  title: 'Sub-redes e CIDR',
  subtitle: 'Dividindo redes: prefixo, máscara e quantos endereços cabem',
  blurb:
    'Um passo além do IP: entenda a parte de rede e a de host, o que a máscara faz, quantos endereços cabem numa rede e como o CIDR divide tudo sem desperdício.',
  available: true,
  steps: [
    {
      id: 'rede-e-host',
      title: 'Rede e host: as duas metades do IP',
      basic: [
        'Todo endereço IP tem duas partes: a parte da “rede” (onde você está) e a parte do “host” (quem você é dentro dela).',
        'Aparelhos na mesma rede compartilham a mesma parte de rede — e só mudam a parte do host.',
        'No diagrama, cada caixa é uma rede: os aparelhos de uma compartilham o prefixo 192.168.1; os da outra, o 192.168.2.',
      ],
      advanced: [
        {
          title: 'Prefixo de rede',
          paragraphs: [
            'A parte inicial do IP se chama “prefixo de rede”. Hosts diferentes têm hosts diferentes, mas o mesmo prefixo.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc1', x: 140, y: 200, kind: 'computer', label: 'PC', sub: '192.168.1.10' },
          { id: 'ph1', x: 140, y: 420, kind: 'phone', label: 'Celular', sub: '192.168.1.20' },
          { id: 'router', x: 450, y: 310, kind: 'node', label: 'Roteador' },
          { id: 'pc2', x: 760, y: 200, kind: 'computer', label: 'PC', sub: '192.168.2.10' },
          { id: 'ph2', x: 760, y: 420, kind: 'phone', label: 'Celular', sub: '192.168.2.20' },
        ],
        links: [
          link('l1', 'pc1', 'router', 'ethernet'),
          link('l2', 'ph1', 'router', 'wifi'),
          link('l3', 'router', 'pc2', 'ethernet'),
          link('l4', 'router', 'ph2', 'ethernet'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['pc1', 'ph1'], label: 'rede 192.168.1.0' },
          { id: 'c2', nodeIds: ['pc2', 'ph2'], label: 'rede 192.168.2.0' },
        ],
        packets: [pkt('p1', ['pc1', 'router', 'pc2'], 'data', { label: 'entre redes', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'mesma rede = mesmo prefixo' }],
    },
    {
      id: 'mascara',
      title: 'A máscara de sub-rede',
      basic: [
        'A máscara de sub-rede diz, exatamente, onde termina a parte da rede e onde começa a do host.',
        'Na máscara 255.255.255.0, os três primeiros grupos (192.168.1) são a rede; o último (.10) é o host.',
        'A forma “/24” é só um jeito mais curto de escrever a mesma máscara (24 bits de rede).',
      ],
      advanced: [
        {
          title: 'Máscara em binário',
          paragraphs: [
            'A máscara em binário é uma sequência de 1s (parte da rede) seguida de 0s (parte do host).',
            '255 = 11111111. Por isso 255.255.255.0 = 24 bits 1 → /24.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 300, y: 260, kind: 'computer', label: 'PC', sub: '192.168.1.10' },
          { id: 'mask', x: 660, y: 260, kind: 'server', label: 'Máscara', sub: '255.255.255.0 = /24' },
        ],
        links: [link('l1', 'pc', 'mask', 'relation', 'marca rede × host')],
        packets: [],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'a máscara separa rede de host' }],
    },
    {
      id: 'quantos',
      title: 'Quantos endereços cabem?',
      basic: [
        'Numa rede /24 (máscara 255.255.255.0), a parte do host tem 8 bits — ou seja, 256 combinações (0 a 255).',
        'Dessas, duas são reservadas: a primeira é o endereço da própria rede e a última é o “broadcast” (mensagem para todos). Sobram 254 para os aparelhos.',
        'No diagrama, a rede tem espaço para muitos aparelhos — todos com o mesmo prefixo.',
      ],
      advanced: [
        {
          title: 'A conta',
          paragraphs: [
            'Hosts = 2^n − 2, onde n é o número de bits de host. Para /24, n = 8 → 2⁸ − 2 = 254.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'a', x: 120, y: 200, kind: 'computer', label: '.2' },
          { id: 'b', x: 260, y: 140, kind: 'phone', label: '.3' },
          { id: 'c', x: 260, y: 400, kind: 'computer', label: '.4' },
          { id: 'd', x: 420, y: 300, kind: 'computer', label: '.5' },
        ],
        links: [],
        clouds: [
          { id: 'c1', nodeIds: ['a', 'b', 'c', 'd'], label: '192.168.1.0/24 · 254 aparelhos' },
        ],
        packets: [],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'cada aparelho ocupa um endereço de host' }],
    },
    {
      id: 'cidr',
      title: 'CIDR: dividir sem desperdício',
      basic: [
        'Às vezes não precisamos de 254 endereços — queremos dividir a rede em pedaços menores. É isso que o CIDR permite.',
        'Uma rede /24 pode virar duas /25 (128 endereços cada), quatro /26 (64 cada) e assim por diante.',
        'No diagrama, a rede original foi dividida em duas metades.',
      ],
      advanced: [
        {
          title: 'Notação CIDR',
          paragraphs: [
            'CIDR = Classless Inter-Domain Routing. O número depois da barra (/24, /25…) é o tamanho do prefixo.',
            'Quanto maior o número, menor a rede: /25 tem metade dos endereços de /24.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'router', x: 450, y: 310, kind: 'node', label: 'Roteador' },
          { id: 'h1', x: 170, y: 210, kind: 'computer', label: '.10', sub: 'primeira metade' },
          { id: 'h2', x: 730, y: 210, kind: 'computer', label: '.130', sub: 'segunda metade' },
        ],
        links: [
          link('l1', 'h1', 'router', 'ethernet'),
          link('l2', 'router', 'h2', 'ethernet'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['h1'], label: '192.168.1.0/25' },
          { id: 'c2', nodeIds: ['h2'], label: '192.168.1.128/25' },
        ],
        packets: [pkt('p1', ['h1', 'router', 'h2'], 'data', { label: 'entre sub-redes', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'duas sub-redes a partir de uma' }],
    },
    {
      id: 'na-pratica',
      title: 'Na prática: veja a máscara',
      basic: [
        'No terminal ao lado, o “ip addr” mostra o seu IP junto com a máscara (ex.: 192.168.1.10/24).',
        'O “ip route” mostra a rota padrão — o caminho para fora da sua sub-rede.',
      ],
      advanced: [
        {
          title: 'E no seu computador?',
          paragraphs: [
            'No Windows, o “ipconfig” mostra a “Máscara de Sub-rede”. No Linux/macOS, o “ip addr” mostra o /24.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 300, kind: 'computer', label: 'Seu PC', sub: '192.168.1.10/24' },
          { id: 'router', x: 460, y: 300, kind: 'node', label: 'Gateway', sub: '192.168.1.1' },
          { id: 'internet', x: 790, y: 300, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'pc', 'router', 'ethernet'),
          link('l2', 'router', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['pc', 'router', 'internet'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      terminal: {
        chips: ['ip addr', 'ip route'],
        intro: ['Veja a máscara (/24) no seu endereço:'],
      },
    },
  ],
}
