import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f6Equipamentos: Lesson = {
  id: 'fund-equipamentos',
  order: 6,
  title: 'Os equipamentos da rede',
  subtitle: 'Modem, roteador, switch e ponto de acesso: quem faz o quê',
  blurb:
    'Conheça os equipamentos da sua casa: o modem (a ponte com o provedor), o roteador (o gerente), o switch (o distribuidor) e o AP (o Wi-Fi).',
  available: true,
  steps: [
    {
      id: 'quem-e-quem',
      title: 'Quem é quem na sua casa',
      basic: [
        'Na sua casa, quatro funções trabalham juntas: o modem, o roteador, o switch e o ponto de acesso. Muitas vezes, tudo mora num aparelho só.',
        'Cada um tem um papel: o modem fala com o provedor; o roteador decide rotas e dá endereços; o switch distribui o cabo; o AP cria o Wi-Fi.',
        'No diagrama, acompanhe os dados saindo do computador até a internet.',
      ],
      advanced: [
        {
          title: 'Tudo num aparelho só',
          paragraphs: [
            'O “roteador de casa” que a operadora entrega costuma ser modem + roteador + switch + AP num único equipamento.',
            'Separar mentalmente essas funções ajuda a entender redes maiores (e o LibreMesh).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'internet', x: 880, y: 110, kind: 'internet', label: 'Internet' },
          { id: 'modem', x: 660, y: 190, kind: 'node', label: 'Modem' },
          { id: 'router', x: 430, y: 300, kind: 'router', label: 'Roteador', sub: 'dá IPs e decide rotas', emphasis: true },
          { id: 'sw', x: 200, y: 180, kind: 'node', label: 'Switch' },
          { id: 'ap', x: 200, y: 440, kind: 'node', label: 'Ponto de acesso' },
          { id: 'pc', x: 60, y: 140, kind: 'computer', label: 'PC' },
          { id: 'phone', x: 60, y: 360, kind: 'phone', label: 'Celular' },
        ],
        links: [
          link('l1', 'internet', 'modem', 'uplink'),
          link('l2', 'modem', 'router', 'uplink'),
          link('l3', 'router', 'sw', 'ethernet'),
          link('l4', 'router', 'ap', 'ethernet'),
          link('l5', 'sw', 'pc', 'ethernet'),
          link('l6', 'ap', 'phone', 'wifi'),
        ],
        packets: [pkt('p1', ['pc', 'sw', 'router', 'modem', 'internet'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [
        { swatch: 'var(--c-up)', label: 'para a internet' },
        { swatch: 'var(--c-eth)', label: 'com fio' },
        { swatch: 'var(--c-wifi)', label: 'Wi-Fi' },
      ],
    },
    {
      id: 'modem',
      title: 'O modem: a ponte com o provedor',
      basic: [
        'O modem é a “ponte” entre a sua casa e o provedor de internet. Ele converte o sinal que chega (fibra, cabo ou telefone) em rede de computador.',
        'Sem ele, os dados da sua casa não entrariam nem sairiam para a internet.',
        'No diagrama, o modem fica entre a sua rede e o sinal do provedor.',
      ],
      advanced: [
        {
          title: 'Modulação',
          paragraphs: [
            '“Modem” vem de modulador/demodulador: ele modula (transforma) os dados em sinal para o provedor e demodula na volta.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 130, y: 300, kind: 'computer', label: 'Sua rede', sub: 'casa' },
          { id: 'modem', x: 440, y: 300, kind: 'node', label: 'Modem', emphasis: true },
          { id: 'internet', x: 780, y: 300, kind: 'internet', label: 'Provedor' },
        ],
        links: [
          link('l1', 'pc', 'modem', 'ethernet', 'rede da casa'),
          link('l2', 'modem', 'internet', 'uplink', 'sinal do provedor'),
        ],
        packets: [pkt('p1', ['pc', 'modem', 'internet'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'a ponte com o provedor' }],
    },
    {
      id: 'roteador',
      title: 'O roteador: o gerente do tráfego',
      basic: [
        'O roteador decide para onde cada pacote deve ir: se é para outro aparelho da sua casa ou para fora, na internet.',
        'Ele também distribui os endereços IP da sua rede (via DHCP) — por isso cada aparelho recebe um IP ao se conectar.',
        'No diagrama, o roteador encaminha o tráfego do computador para a internet.',
      ],
      advanced: [
        {
          title: 'Roteamento',
          paragraphs: [
            'O roteador mantém uma tabela de rotas: ele sabe que tudo o que é “de fora” vai para o gateway (o provedor).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 130, y: 200, kind: 'computer', label: 'PC' },
          { id: 'phone', x: 130, y: 440, kind: 'phone', label: 'Celular' },
          { id: 'router', x: 440, y: 320, kind: 'router', label: 'Roteador', emphasis: true },
          { id: 'internet', x: 820, y: 320, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'pc', 'router', 'ethernet'),
          link('l2', 'phone', 'router', 'wifi'),
          link('l3', 'router', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['pc', 'router', 'internet'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'o roteador encaminha o tráfego' }],
    },
    {
      id: 'switch',
      title: 'O switch: o distribuidor com fio',
      basic: [
        'O switch é um “multiplexador” de cabos: ele liga vários aparelhos por fio entre si, dentro do mesmo lugar.',
        'Se você tem muitos computadores num escritório, eles se conectam por cabos a um switch.',
        'No diagrama, o switch liga o roteador aos computadores por cabo.',
      ],
      advanced: [
        {
          title: 'Camada 2',
          paragraphs: [
            'O switch trabalha com os endereços físicos (MAC) e encaminha os dados só para a porta certa — por isso é eficiente.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'router', x: 300, y: 150, kind: 'node', label: 'Roteador' },
          { id: 'sw', x: 300, y: 330, kind: 'node', label: 'Switch', emphasis: true },
          { id: 'pc1', x: 90, y: 470, kind: 'computer', label: 'PC 1' },
          { id: 'pc2', x: 300, y: 520, kind: 'computer', label: 'PC 2' },
          { id: 'pc3', x: 520, y: 470, kind: 'computer', label: 'PC 3' },
        ],
        links: [
          link('l1', 'router', 'sw', 'ethernet'),
          link('l2', 'sw', 'pc1', 'ethernet'),
          link('l3', 'sw', 'pc2', 'ethernet'),
          link('l4', 'sw', 'pc3', 'ethernet'),
        ],
        packets: [pkt('p1', ['pc1', 'sw', 'pc2'], 'data', { label: 'dados', hopMs: 900 })],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'tudo ligado por cabo ao switch' }],
    },
    {
      id: 'ap',
      title: 'O ponto de acesso: o Wi-Fi',
      basic: [
        'O ponto de acesso (AP) cria a rede sem fio: ele “anuncia” o nome da rede (SSID) e os aparelhos sem fio se conectam a ele.',
        'No diagrama, os celulares conversam com o AP pelo ar.',
        'Resumindo: modem (ponte com o provedor) → roteador (decide rotas e dá IPs) → switch (cabos) e AP (Wi-Fi). Na sua casa, tudo isso costuma estar num aparelho só.',
      ],
      advanced: [
        {
          title: 'E no LibreMesh?',
          paragraphs: [
            'Num nó LibreMesh, o rádio faz o papel do AP (wlan0-ap, para os clientes) e também do enlace mesh (wlan0-mesh, para os outros nós) — como você verá na lição “As interfaces de rede”.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'ap', x: 440, y: 300, kind: 'node', label: 'Ponto de acesso', sub: 'anuncia o SSID', emphasis: true },
          { id: 'phone1', x: 130, y: 180, kind: 'phone', label: 'Celular' },
          { id: 'phone2', x: 130, y: 430, kind: 'phone', label: 'Tablet' },
        ],
        links: [
          link('l1', 'phone1', 'ap', 'wifi'),
          link('l2', 'phone2', 'ap', 'wifi'),
        ],
        packets: [pkt('p1', ['phone1', 'ap', 'phone2'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-wifi)', label: 'o AP cria o Wi-Fi' }],
    },
  ],
}
