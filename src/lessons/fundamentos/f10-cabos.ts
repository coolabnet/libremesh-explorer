import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f10Cabos: Lesson = {
  id: 'fund-cabos',
  order: 10,
  title: 'Cabos e cabeamento',
  subtitle: 'Do sinal elétrico à fibra: como os dados viajam no fio',
  blurb:
    'Conheça os meios físicos: par trançado (o cabo de rede), fibra óptica, cabo direto × cruzado, e como se organiza um rack com patch panel.',
  available: true,
  steps: [
    {
      id: 'sinal',
      title: 'Como os dados viram sinal',
      basic: [
        'Os dados são números — mas para viajar, eles viram sinal físico. Há três jeitos: luz (na fibra), eletricidade (no cabo de cobre) e ondas de rádio (no Wi-Fi).',
        'Cada meio tem seu custo, alcance e velocidade.',
        'No diagrama, três pares de aparelhos conversando por meios diferentes.',
      ],
      advanced: [
        {
          title: 'Os três meios',
          paragraphs: [
            'Fibra: muita velocidade e alcance, mais cara. Cobre: barato e simples, alcance menor. Rádio: sem fio, prático, sujeito a interferência.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'a1', x: 140, y: 120, kind: 'computer', label: 'PC' },
          { id: 'a2', x: 360, y: 120, kind: 'node', label: 'Switch', sub: 'cobre (eletricidade)' },
          { id: 'b1', x: 140, y: 300, kind: 'computer', label: 'PC' },
          { id: 'b2', x: 360, y: 300, kind: 'node', label: 'Fibra', sub: 'luz' },
          { id: 'c1', x: 140, y: 480, kind: 'phone', label: 'Celular' },
          { id: 'c2', x: 360, y: 480, kind: 'node', label: 'AP', sub: 'ondas de rádio' },
        ],
        links: [
          link('l1', 'a1', 'a2', 'ethernet'),
          link('l2', 'b1', 'b2', 'uplink'),
          link('l3', 'c1', 'c2', 'wifi'),
        ],
        packets: [],
      },
      legend: [
        { swatch: 'var(--c-eth)', label: 'cobre (eletricidade)' },
        { swatch: 'var(--c-up)', label: 'fibra (luz)' },
        { swatch: 'var(--c-wifi)', label: 'rádio (ondas)' },
      ],
    },
    {
      id: 'par-trancado',
      title: 'Par trançado: o cabo mais comum',
      basic: [
        'O cabo de rede mais comum é o par trançado: 8 fios, agrupados em 4 pares (os pares são “trançados” para reduzir interferência).',
        'Na ponta dele vai o conector RJ45 — o “plug” de rede que você encaixa no computador ou no switch.',
        'No diagrama, o cabo liga o computador ao switch.',
      ],
      advanced: [
        {
          title: 'Categorias',
          paragraphs: [
            'Há categorias (Cat5e, Cat6, Cat6a…): quanto maior, mais velocidade o cabo suporta.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 150, y: 300, kind: 'computer', label: 'PC' },
          { id: 'cabo', x: 450, y: 300, kind: 'server', label: 'RJ45', sub: '8 fios · 4 pares' },
          { id: 'sw', x: 760, y: 300, kind: 'node', label: 'Switch' },
        ],
        links: [
          link('l1', 'pc', 'cabo', 'ethernet'),
          link('l2', 'cabo', 'sw', 'ethernet'),
        ],
        packets: [pkt('p1', ['pc', 'cabo', 'sw'], 'data', { label: 'dados', hopMs: 900 })],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'par trançado com conector RJ45' }],
    },
    {
      id: 'direto-cruzado',
      title: 'Cabo direto e cabo cruzado',
      basic: [
        'Há dois jeitos de montar o cabo: “direto” (as duas pontas iguais) e “cruzado” (alguns fios trocados de posição).',
        'O direto liga aparelhos diferentes (computador → switch). O cruzado liga aparelhos iguais (computador → computador, sem switch).',
        'Hoje, a maioria dos equipamentos detecta sozinha — mas o conceito continua valendo.',
      ],
      advanced: [
        {
          title: 'Auto-MDIX',
          paragraphs: [
            'A maioria dos switches modernos tem auto-MDIX: eles ajustam sozinhos, então o cabo cruzado quase não é mais necessário.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc1', x: 150, y: 180, kind: 'computer', label: 'PC' },
          { id: 'sw', x: 400, y: 180, kind: 'node', label: 'Switch', sub: 'cabo direto' },
          { id: 'pcA', x: 150, y: 430, kind: 'computer', label: 'PC' },
          { id: 'pcB', x: 400, y: 430, kind: 'computer', label: 'PC', sub: 'cabo cruzado' },
        ],
        links: [
          link('l1', 'pc1', 'sw', 'ethernet'),
          link('l2', 'pcA', 'pcB', 'ethernet'),
        ],
        packets: [],
      },
      legend: [
        { swatch: 'var(--c-eth)', label: 'direto (aparelhos diferentes)' },
        { swatch: 'var(--c-eth)', label: 'cruzado (aparelhos iguais)' },
      ],
    },
    {
      id: 'crimpagem',
      title: 'Crimpagem, patch panel e rack',
      basic: [
        'Montar um cabo de rede se chama “crimpar”: usar o alicate de crimpagem para prender o conector RJ45 na ponta do cabo.',
        'Em lugares com muitos cabos, usa-se o patch panel (onde os cabos chegam) e o rack (o armário que organiza tudo).',
        'No diagrama, os cabos chegam ao patch panel e dali vão ao switch.',
      ],
      advanced: [
        {
          title: 'Cabeamento estruturado',
          paragraphs: [
            'O cabeamento estruturado organiza tudo: tomadas, patch panel, rack e etiquetas — para qualquer cabo ser achado e trocado facilmente.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 130, y: 220, kind: 'computer', label: 'PCs' },
          { id: 'patch', x: 400, y: 300, kind: 'server', label: 'Patch panel' },
          { id: 'sw', x: 680, y: 300, kind: 'node', label: 'Switch' },
          { id: 'rack', x: 850, y: 220, kind: 'server', label: 'Rack' },
        ],
        links: [
          link('l1', 'pc', 'patch', 'ethernet'),
          link('l2', 'patch', 'sw', 'ethernet'),
          link('l3', 'sw', 'rack', 'relation'),
        ],
        packets: [pkt('p1', ['pc', 'patch', 'sw'], 'data', { label: 'dados', hopMs: 900 })],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'cabos organizados no patch panel' }],
    },
    {
      id: 'fibra',
      title: 'Fibra óptica: velocidade e distância',
      basic: [
        'A fibra óptica transmite dados por luz, dentro de um fio de vidro ou plástico.',
        'Ela alcança distâncias muito maiores e velocidades muito maiores que o cobre — é o que liga cidades, países e o fundo do mar.',
        'No diagrama, dois lugares distantes ligados por fibra.',
      ],
      advanced: [
        {
          title: 'Onde se usa',
          paragraphs: [
            'Dentro de data centers, entre bairros (FTTH: fibra até a casa) e nos cabos submarinos.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'a', x: 160, y: 300, kind: 'computer', label: 'Lugar A' },
          { id: 'b', x: 780, y: 300, kind: 'computer', label: 'Lugar B' },
        ],
        links: [link('l1', 'a', 'b', 'uplink', 'fibra (luz)')],
        packets: [pkt('p1', ['a', 'b'], 'data', { label: 'dados', hopMs: 1100 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'fibra óptica: luz, longa distância' }],
    },
  ],
}
