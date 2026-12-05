import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f2Internet: Lesson = {
  id: 'fund-internet',
  order: 2,
  title: 'Como a internet funciona',
  subtitle: 'Pacotes, roteadores e uma rede que se desvia sozinha',
  blurb:
    'Entenda por que a internet divide tudo em pacotes, como os roteadores levam os dados de um lado ao outro e por que a rede não cai quando um caminho falha.',
  available: true,
  steps: [
    {
      id: 'rede-de-redes',
      title: 'Uma rede de redes',
      basic: [
        'A Internet é, na prática, uma rede de redes: milhares de redes menores (a da sua casa, da escola, das empresas) ligadas umas às outras.',
        'Para um dado ir da sua casa até um site, ele atravessa várias redes no caminho.',
        'No diagrama, os dados saem de uma LAN, passam pela internet e chegam em outra LAN.',
      ],
      advanced: [
        {
          title: 'Interligação',
          paragraphs: [
            'Cada rede tem um roteador que a conecta às demais. São esses roteadores que “colam” todas as redes numa rede só.',
            'Por isso se diz que a internet é descentralizada: não existe um ponto central que mande em tudo.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pcA', x: 130, y: 200, kind: 'computer', label: 'Computador' },
          { id: 'routerA', x: 250, y: 300, kind: 'node', label: 'Roteador A' },
          { id: 'internet', x: 470, y: 300, kind: 'internet', label: 'Internet' },
          { id: 'routerB', x: 690, y: 300, kind: 'node', label: 'Roteador B' },
          { id: 'pcB', x: 810, y: 200, kind: 'computer', label: 'Computador' },
        ],
        links: [
          link('l1', 'pcA', 'routerA', 'ethernet'),
          link('l2', 'routerA', 'internet', 'uplink'),
          link('l3', 'internet', 'routerB', 'uplink'),
          link('l4', 'routerB', 'pcB', 'ethernet'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['pcA', 'routerA'], label: 'LAN A' },
          { id: 'c2', nodeIds: ['routerB', 'pcB'], label: 'LAN B' },
        ],
        packets: [pkt('p1', ['pcA', 'routerA', 'internet', 'routerB', 'pcB'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'a internet liga as redes entre si' }],
    },
    {
      id: 'pacotes',
      title: 'Pacotes, não circuitos',
      basic: [
        'Quando você manda algo pela internet, o dado não vai inteiro de uma vez: ele é quebrado em “pacotes” — pedacinhos que viajam separados.',
        'Cada pacote pode seguir por um caminho diferente e chegar em ordem diferente. No destino, tudo se remonta.',
        'No diagrama, dois pacotes da mesma mensagem seguem caminhos diferentes e chegam ao mesmo destino.',
      ],
      advanced: [
        {
          title: 'Comutação de pacotes',
          paragraphs: [
            'Isso se chama comutação de pacotes — o oposto da comutação de circuitos (em que um caminho fica reservado só para você, como numa ligação telefônica antiga).',
            'A comutação de pacotes aproveita melhor a rede: o caminho fica livre para outros dados quando você não está usando.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pcA', x: 140, y: 300, kind: 'computer', label: 'Origem' },
          { id: 'r1', x: 400, y: 180, kind: 'node', label: 'Roteador 1' },
          { id: 'r2', x: 400, y: 420, kind: 'node', label: 'Roteador 2' },
          { id: 'pcB', x: 780, y: 300, kind: 'computer', label: 'Destino' },
        ],
        links: [
          link('l1', 'pcA', 'r1', 'ethernet'),
          link('l2', 'pcA', 'r2', 'ethernet'),
          link('l3', 'r1', 'pcB', 'ethernet'),
          link('l4', 'r2', 'pcB', 'ethernet'),
        ],
        packets: [
          pkt('p1', ['pcA', 'r1', 'pcB'], 'data', { label: 'pacote 1', hopMs: 900 }),
          pkt('p2', ['pcA', 'r2', 'pcB'], 'data', { label: 'pacote 2', hopMs: 900, offsetMs: 1300 }),
        ],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'cada pacote escolhe um caminho' }],
    },
    {
      id: 'roteadores',
      title: 'Roteadores: os correios',
      basic: [
        'Os roteadores são os “correios” da internet: cada um recebe um pacote, olha o endereço de destino e o repassa para o próximo roteador.',
        'Esse repasse de um roteador para outro se chama “salto” (hop). Uma mensagem pode dar vários saltos até chegar.',
        'No diagrama, acompanhe o pacote pulando de roteador em roteador.',
      ],
      advanced: [
        {
          title: 'Salto a salto',
          paragraphs: [
            'Cada roteador só precisa saber para qual vizinho mandar o pacote — não precisa conhecer o caminho inteiro.',
            'Essa é a beleza do roteamento: a decisão é local, mas o resultado é global.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 130, y: 300, kind: 'computer', label: 'Origem' },
          { id: 'r1', x: 320, y: 180, kind: 'node', label: 'Roteador 1' },
          { id: 'r2', x: 520, y: 420, kind: 'node', label: 'Roteador 2' },
          { id: 'r3', x: 700, y: 220, kind: 'node', label: 'Roteador 3' },
          { id: 'srv', x: 880, y: 300, kind: 'server', label: 'Destino' },
        ],
        links: [
          link('l1', 'pc', 'r1', 'ethernet'),
          link('l2', 'r1', 'r2', 'relation'),
          link('l3', 'r2', 'r3', 'relation'),
          link('l4', 'r3', 'srv', 'ethernet'),
        ],
        packets: [pkt('p1', ['pc', 'r1', 'r2', 'r3', 'srv'], 'data', { label: 'pacote', hopMs: 900 })],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'salto entre roteadores' }],
    },
    {
      id: 'resiliente',
      title: 'Resiliente: a rede se desvia',
      basic: [
        'Se um caminho quebra (um cabo cortado, um aparelho desligado), a internet não para: os pacotes simplesmente procuram outro caminho.',
        'Foi pensada para ser assim desde o começo — para continuar funcionando mesmo com falhas.',
        'No diagrama, o caminho de cima caiu, e o pacote se desviou pelo caminho de baixo.',
      ],
      advanced: [
        {
          title: 'Por que isso funciona',
          paragraphs: [
            'Como os roteadores trocam informações entre si, eles percebem quando um caminho cai e recalculam a rota.',
            'É o mesmo princípio que o LibreMesh usa dentro da rede mesh — você verá isso nas lições do LibreMesh.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 130, y: 300, kind: 'computer', label: 'Origem' },
          { id: 'rA', x: 380, y: 180, kind: 'node', label: 'Roteador A' },
          { id: 'rB', x: 380, y: 440, kind: 'node', label: 'Roteador B' },
          { id: 'dest', x: 780, y: 300, kind: 'server', label: 'Destino' },
        ],
        links: [
          link('l1', 'pc', 'rA', 'ethernet'),
          link('l2', 'pc', 'rB', 'ethernet'),
          link('l3', 'rA', 'dest', 'relation', 'caiu ✕'),
          link('l4', 'rB', 'dest', 'ethernet'),
        ],
        packets: [pkt('p1', ['pc', 'rB', 'dest'], 'data', { label: 'novo caminho', hopMs: 1000 })],
      },
      legend: [
        { swatch: 'var(--c-eth)', label: 'caminho ativo' },
        { swatch: 'var(--c-rel)', label: 'caminho que caiu' },
      ],
    },
    {
      id: 'cabos',
      title: 'Cabos submarinos e a “nuvem”',
      basic: [
        'A internet parece “nuvem”, mas é bem física: são cabos — inclusive cabos cruzando o fundo do oceano — e grandes galpões cheios de servidores (os data centers).',
        'Quando você abre um site de outro continente, seus dados atravessam um cabo submarino.',
        'No diagrama, os dados viajam entre dois continentes por baixo do mar.',
      ],
      advanced: [
        {
          title: 'A infraestrutura real',
          paragraphs: [
            'Os cabos submarinos ligam os continentes e carregam a maior parte do tráfego internacional.',
            'Os data centers concentram os servidores que guardam sites, vídeos e aplicativos.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'srvA', x: 150, y: 240, kind: 'server', label: 'Servidor', sub: 'Continente A' },
          { id: 'srvB', x: 800, y: 240, kind: 'server', label: 'Servidor', sub: 'Continente B' },
        ],
        links: [link('l1', 'srvA', 'srvB', 'uplink', 'cabo submarino')],
        clouds: [
          { id: 'c1', nodeIds: ['srvA'], label: 'Continente A' },
          { id: 'c2', nodeIds: ['srvB'], label: 'Continente B' },
        ],
        packets: [pkt('p1', ['srvA', 'srvB'], 'data', { label: 'dados', hopMs: 1200 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'cabo submarino entre continentes' }],
    },
  ],
}
