import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f9Ipv6: Lesson = {
  id: 'fund-ipv6',
  order: 9,
  title: 'IPv6',
  subtitle: 'O novo endereço: por que existe e como é',
  blurb:
    'Entenda por que o IPv4 está acabando, como é o endereço IPv6 (muito maior) e por que as redes modernas — incluindo o LibreMesh — já o usam.',
  available: true,
  steps: [
    {
      id: 'porque',
      title: 'Por que precisamos de mais endereços?',
      basic: [
        'O IPv4 tem cerca de 4 bilhões de endereços. Parece muito, mas há mais aparelhos conectados no mundo do que isso.',
        'Celulares, computadores, TVs, sensores… tudo quer um endereço. O IPv4 simplesmente acabou.',
        'A solução foi criar um endereço muito maior: o IPv6.',
      ],
      advanced: [
        {
          title: 'O problema real',
          paragraphs: [
            'Técnicas como o NAT (compartilhar um IP público entre vários aparelhos) adiaram o problema, mas não o resolveram.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'a', x: 120, y: 200, kind: 'computer', label: 'PC' },
          { id: 'b', x: 300, y: 140, kind: 'phone', label: 'Celular' },
          { id: 'c', x: 300, y: 380, kind: 'computer', label: 'TV' },
          { id: 'd', x: 470, y: 280, kind: 'phone', label: 'Sensor' },
        ],
        links: [],
        clouds: [
          { id: 'c1', nodeIds: ['a', 'b', 'c', 'd'], label: 'IPv4: ~4 bilhões · acabou' },
        ],
        packets: [],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'mais aparelhos do que endereços' }],
    },
    {
      id: 'formato',
      title: 'Como é o IPv6',
      basic: [
        'O IPv6 é bem maior e escrito diferente: oito grupos de quatro dígitos hexadecimais (0-9 e a-f), separados por dois-pontos.',
        'Exemplo: 2001:db8:0:0:0:0:0:1. Grupos de zeros podem ser encurtados com “::”.',
        'No diagrama, o aparelho tem um endereço IPv6 além do IPv4.',
      ],
      advanced: [
        {
          title: 'A regra do ::',
          paragraphs: [
            'O “::” substitui uma sequência de zeros (só pode aparecer uma vez). Ex.: 2001:db8::1 = 2001:db8:0:0:0:0:0:1.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 320, y: 300, kind: 'computer', label: 'Seu PC', sub: 'IPv6: 2001:db8::1', emphasis: true },
          { id: 'router', x: 680, y: 300, kind: 'node', label: 'Roteador', sub: '2001:db8::ff' },
        ],
        links: [link('l1', 'pc', 'router', 'ethernet')],
        packets: [pkt('p1', ['pc', 'router'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'endereços IPv6 (hexadecimal)' }],
    },
    {
      id: 'oceano',
      title: 'Um oceano de endereços',
      basic: [
        'O IPv6 tem 128 bits — um número astronômico: cerca de 340 undecilhões de endereços (3,4 seguido de 38 zeros).',
        'Na prática, nunca mais vai faltar endereço. Cada grão de areia do planeta poderia ter bilhões de endereços.',
      ],
      advanced: [
        {
          title: 'Sem NAT',
          paragraphs: [
            'Com tanto endereço, cada aparelho pode ter um endereço público único — sem precisar do “quebra-galho” do NAT.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'v6', x: 400, y: 280, kind: 'internet', label: 'IPv6', sub: '340 undecilhões' },
        ],
        links: [],
        clouds: [{ id: 'c1', nodeIds: ['v6'], label: 'nunca vai faltar endereço' }],
        packets: [],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'um espaço de endereços gigantesco' }],
    },
    {
      id: 'libremesh',
      title: 'IPv6 no dia a dia (e no LibreMesh)',
      basic: [
        'Hoje, celulares e redes já usam IPv6 junto com o IPv4 (os dois ao mesmo tempo — “pilha dupla”).',
        'O LibreMesh também suporta IPv6: cada nó e cada cliente pode ter seu endereço IPv6, além do IPv4.',
        'No diagrama, o nó entrega os dois endereços ao cliente.',
      ],
      advanced: [
        {
          title: 'Pilha dupla',
          paragraphs: [
            'A transição para o IPv6 é gradual: os sistemas rodam os dois protocolos ao mesmo tempo até o IPv4 ser aposentado.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 130, y: 300, kind: 'phone', label: 'Celular', sub: 'IPv4 + IPv6' },
          { id: 'node', x: 460, y: 300, kind: 'node', label: 'Nó LibreMesh', emphasis: true },
          { id: 'internet', x: 790, y: 300, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'phone', 'node', 'wifi'),
          link('l2', 'node', 'internet', 'uplink'),
        ],
        packets: [
          pkt('p1', ['phone', 'node'], 'data', { label: 'IPv4', hopMs: 900 }),
          pkt('p2', ['phone', 'node'], 'data', { label: 'IPv6', hopMs: 900, offsetMs: 1200, color: 'var(--c-l3)' }),
        ],
      },
      legend: [
        { swatch: 'var(--c-data)', label: 'IPv4' },
        { swatch: 'var(--c-l3)', label: 'IPv6 (os dois juntos)' },
      ],
    },
  ],
}
