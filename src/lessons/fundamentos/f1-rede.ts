import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f1Rede: Lesson = {
  id: 'fund-rede',
  order: 1,
  title: 'O que é uma rede?',
  subtitle: 'Aparelhos trocando dados — do básico ao tamanho da rede',
  blurb:
    'Para quem nunca estudou redes: o que é uma rede, a diferença entre cliente e servidor, o que é ponto a ponto e os tamanhos de rede (LAN, WAN, Internet).',
  available: true,
  steps: [
    {
      id: 'conceito',
      title: 'O que é uma rede?',
      basic: [
        'Uma rede de computadores é, simplesmente, dois ou mais aparelhos trocando informação entre si. Pode ser por cabo ou por ondas de rádio (Wi-Fi).',
        'Quando você manda uma mensagem, assiste a um vídeo ou abre um site, o seu aparelho está enviando e recebendo dados numa rede.',
        'No diagrama, veja os dados saindo de um computador, passando pelo aparelho do meio e chegando a outro.',
      ],
      advanced: [
        {
          title: 'Pacotes',
          paragraphs: [
            'Os dados são divididos em “pacotes”: pedacinhos que viajam separados pela rede e se remontam no destino.',
            'O aparelho do meio apenas encaminha esses pacotes — ele não precisa entender o que está dentro deles.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pcA', x: 140, y: 300, kind: 'computer', label: 'Computador A' },
          { id: 'pcB', x: 520, y: 140, kind: 'computer', label: 'Computador B' },
          { id: 'phone', x: 520, y: 470, kind: 'phone', label: 'Celular' },
          { id: 'sw', x: 340, y: 300, kind: 'node', label: 'Roteador/Switch', emphasis: true },
        ],
        links: [
          link('l1', 'pcA', 'sw', 'ethernet'),
          link('l2', 'pcB', 'sw', 'ethernet'),
          link('l3', 'phone', 'sw', 'wifi'),
        ],
        packets: [pkt('p1', ['pcA', 'sw', 'pcB'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [
        { swatch: 'var(--c-eth)', label: 'conexão com fio' },
        { swatch: 'var(--c-wifi)', label: 'conexão sem fio (Wi-Fi)' },
      ],
    },
    {
      id: 'cliente-servidor',
      title: 'Cliente e servidor',
      basic: [
        'Na maioria das vezes, um aparelho pede e outro responde. Quem pede é o cliente; quem responde é o servidor.',
        'Exemplo: o seu navegador (cliente) pede uma página, e o servidor do site responde enviando ela.',
        'No diagrama, acompanhe o pedido indo até o servidor e a resposta voltando.',
      ],
      advanced: [
        {
          title: 'Os dois papéis',
          paragraphs: [
            'O mesmo aparelho pode ser cliente e servidor ao mesmo tempo, dependendo da situação.',
            'Essa relação está por trás de quase tudo na internet: e-mail, vídeo, redes sociais.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'cli', x: 140, y: 300, kind: 'computer', label: 'Você', sub: 'cliente · pede' },
          { id: 'net', x: 440, y: 300, kind: 'node', label: 'Internet' },
          { id: 'srv', x: 760, y: 200, kind: 'server', label: 'Servidor', sub: 'responde' },
        ],
        links: [
          link('l1', 'cli', 'net', 'ethernet'),
          link('l2', 'net', 'srv', 'uplink'),
        ],
        packets: [
          pkt('p1', ['cli', 'net', 'srv'], 'data', { label: 'pedido', hopMs: 900 }),
          pkt('p2', ['srv', 'net', 'cli'], 'data', { label: 'resposta', hopMs: 900, offsetMs: 1400, color: 'var(--c-dhcp-resp)' }),
        ],
      },
      legend: [
        { swatch: 'var(--c-data)', label: 'pedido (do cliente ao servidor)' },
        { swatch: 'var(--c-dhcp-resp)', label: 'resposta (do servidor ao cliente)' },
      ],
    },
    {
      id: 'ponto-a-ponto',
      title: 'Ponto a ponto (P2P)',
      basic: [
        'Também dá para dois aparelhos conversarem diretamente, sem servidor no meio. Isso se chama ponto a ponto (P2P).',
        'Exemplo: dois computadores trocando um arquivo, ou os programas de torrent.',
        'No diagrama, os dois aparelhos trocam dados direto, sem ninguém “mandando”.',
      ],
      advanced: [
        {
          title: 'Todo mundo é cliente e servidor',
          paragraphs: [
            'No ponto a ponto, cada participante faz o papel de cliente e de servidor ao mesmo tempo.',
            'É um modelo comum quando não se quer depender de um servidor central.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pcA', x: 250, y: 280, kind: 'computer', label: 'Computador A' },
          { id: 'pcB', x: 650, y: 280, kind: 'computer', label: 'Computador B' },
        ],
        links: [link('l1', 'pcA', 'pcB', 'ethernet', 'direto, sem servidor')],
        packets: [
          pkt('p1', ['pcA', 'pcB'], 'data', { label: 'arquivo', hopMs: 900 }),
          pkt('p2', ['pcB', 'pcA'], 'data', { label: 'arquivo', hopMs: 900, offsetMs: 1300 }),
        ],
      },
      legend: [{ swatch: 'var(--c-eth)', label: 'ligação direta entre os dois' }],
    },
    {
      id: 'lan-wan-internet',
      title: 'LAN, WAN e Internet (o tamanho)',
      basic: [
        'Redes têm tamanhos diferentes. A LAN é a rede local (a da sua casa ou da escola). A WAN cobre longas distâncias. E a Internet é a rede de todas as redes — a maior de todas.',
        'Para sair da sua LAN e chegar à internet, os seus dados passam pelo roteador e pelo provedor.',
        'No diagrama, siga os dados da sua casa até a internet.',
      ],
      advanced: [
        {
          title: 'As siglas',
          paragraphs: [
            'LAN = Local Area Network (rede local). WAN = Wide Area Network (rede de longa distância).',
            'Internet (com I maiúsculo) é a rede mundial de computadores — na prática, uma rede de redes.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 150, y: 250, kind: 'computer', label: 'Computador' },
          { id: 'phone', x: 150, y: 440, kind: 'phone', label: 'Celular' },
          { id: 'router', x: 430, y: 300, kind: 'node', label: 'Seu roteador' },
          { id: 'provider', x: 650, y: 300, kind: 'node', label: 'Provedor', sub: 'WAN' },
          { id: 'internet', x: 880, y: 300, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'pc', 'router', 'ethernet'),
          link('l2', 'phone', 'router', 'wifi'),
          link('l3', 'router', 'provider', 'uplink'),
          link('l4', 'provider', 'internet', 'uplink'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['pc', 'phone'], label: 'LAN (sua casa)' },
        ],
        packets: [pkt('p1', ['pc', 'router', 'provider', 'internet'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [
        { swatch: 'var(--c-eth)', label: 'com fio' },
        { swatch: 'var(--c-wifi)', label: 'Wi-Fi' },
        { swatch: 'var(--c-up)', label: 'saída para a internet' },
      ],
    },
  ],
}
