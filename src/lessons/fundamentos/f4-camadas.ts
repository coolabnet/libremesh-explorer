import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f4Camadas: Lesson = {
  id: 'fund-camadas',
  order: 4,
  title: 'Como os dados viajam (camadas)',
  subtitle: 'A pilha de camadas, do que você vê até o cabo',
  blurb:
    'Uma viagem de cima para baixo pelas camadas da rede: aplicação (HTTP/DNS), transporte (TCP), rede (IP) e o meio físico (Wi-Fi e cabos).',
  available: true,
  steps: [
    {
      id: 'pilha',
      title: 'Uma pilha de camadas',
      basic: [
        'Para entender como os dados viajam, os técnicos dividem o trabalho em “camadas”. Cada camada faz uma parte, e as camadas se empilham.',
        'Na hora de enviar, o dado desce a pilha; na hora de receber, sobe de novo. Cada camada só conversa com a vizinha.',
        'No diagrama, o dado desce por quatro camadas antes de ir para o fio ou para o ar.',
      ],
      advanced: [
        {
          title: 'OSI e TCP/IP',
          paragraphs: [
            'O modelo OSI tem 7 camadas; o modelo TCP/IP (o que a internet usa) tem 4. Aqui usamos uma versão simples de 4 camadas.',
            'A ideia é a mesma nos dois: separar responsabilidades para que cada parte seja simples.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'app', x: 400, y: 110, kind: 'server', label: 'Aplicação', sub: 'HTTP, DNS…' },
          { id: 'trans', x: 400, y: 240, kind: 'server', label: 'Transporte', sub: 'TCP' },
          { id: 'net', x: 400, y: 370, kind: 'server', label: 'Rede', sub: 'IP' },
          { id: 'link', x: 400, y: 500, kind: 'server', label: 'Enlace/Física', sub: 'Wi-Fi, cabo' },
        ],
        links: [
          link('l1', 'app', 'trans', 'relation'),
          link('l2', 'trans', 'net', 'relation'),
          link('l3', 'net', 'link', 'relation'),
        ],
        packets: [pkt('p1', ['app', 'trans', 'net', 'link'], 'data', { label: 'dados descendo', hopMs: 900 })],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'o dado passa de camada em camada' }],
    },
    {
      id: 'aplicacao',
      title: 'Aplicação: HTTP e DNS',
      basic: [
        'A camada mais alta é a que você usa de verdade: os aplicativos. O HTTP é o protocolo da web — o que o navegador usa para pedir páginas.',
        'Antes de pedir a página, o navegador pergunta ao DNS qual é o endereço IP do nome (ex.: coolab.org → 123.45.67.89).',
        'No diagrama, primeiro o nome vira IP no DNS; depois a página é pedida ao servidor.',
      ],
      advanced: [
        {
          title: 'Nomes e números',
          paragraphs: [
            'As pessoas lembram nomes (coolab.org); os computadores usam números (IP). O DNS faz essa tradução.',
            'Outros protocolos de aplicação: SMTP (e-mail), FTP (arquivos), entre outros.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 130, y: 300, kind: 'computer', label: 'Você', sub: 'navegador' },
          { id: 'dns', x: 560, y: 150, kind: 'server', label: 'DNS', sub: 'nome → IP' },
          { id: 'web', x: 780, y: 300, kind: 'server', label: 'Servidor web', sub: 'o site' },
        ],
        links: [
          link('l1', 'pc', 'dns', 'relation', '1. qual o IP?'),
          link('l2', 'pc', 'web', 'uplink', '2. pede a página'),
        ],
        packets: [
          pkt('p1', ['pc', 'dns'], 'data', { label: 'coolab.org?', hopMs: 900 }),
          pkt('p2', ['pc', 'web'], 'data', { label: 'página', hopMs: 900, offsetMs: 1300 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-rel)', label: 'consulta ao DNS' },
        { swatch: 'var(--c-up)', label: 'pedido da página (HTTP)' },
      ],
    },
    {
      id: 'transporte',
      title: 'Transporte: TCP (entrega garantida)',
      basic: [
        'A camada de transporte garante que os dados cheguem inteiros e na ordem certa. O protocolo mais comum é o TCP.',
        'Quando você recebe algo, o TCP avisa: “recebi, pode mandar o próximo”. Se algo se perde, ele pede de novo.',
        'No diagrama, veja o dado indo e a confirmação voltando.',
      ],
      advanced: [
        {
          title: 'TCP × UDP',
          paragraphs: [
            'O TCP é confiável (verifica tudo). O UDP é mais rápido, mas não confirma — usado em vídeo ao vivo e jogos, onde perder um pedaço é melhor do que atrasar.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'a', x: 200, y: 300, kind: 'computer', label: 'Origem' },
          { id: 'b', x: 700, y: 300, kind: 'computer', label: 'Destino' },
        ],
        links: [link('l1', 'a', 'b', 'uplink')],
        packets: [
          pkt('p1', ['a', 'b'], 'data', { label: 'dados', hopMs: 900 }),
          pkt('p2', ['b', 'a'], 'data', { label: 'ok, recebi', hopMs: 900, offsetMs: 1300, color: 'var(--c-dhcp-resp)' }),
        ],
      },
      legend: [{ swatch: 'var(--c-dhcp-resp)', label: 'confirmação de recebimento (TCP)' }],
    },
    {
      id: 'rede',
      title: 'Rede: o IP (endereçamento)',
      basic: [
        'A camada de rede cuida do endereço: coloca no pacote o IP de origem e o de destino.',
        'São os roteadores, trabalhando nessa camada, que encaminham o pacote salto a salto até o destino.',
        'No diagrama, o pacote com endereço IP atravessa os roteadores.',
      ],
      advanced: [
        {
          title: 'O que a camada de rede faz',
          paragraphs: [
            'Ela não se preocupa com o conteúdo nem com a entrega confiável (isso é do TCP) — só com levar o pacote de um IP a outro.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'a', x: 130, y: 300, kind: 'computer', label: 'Origem', sub: '192.168.0.2' },
          { id: 'r1', x: 380, y: 220, kind: 'node', label: 'Roteador 1' },
          { id: 'r2', x: 600, y: 380, kind: 'node', label: 'Roteador 2' },
          { id: 'b', x: 820, y: 300, kind: 'server', label: 'Destino', sub: '123.45.67.89' },
        ],
        links: [
          link('l1', 'a', 'r1', 'ethernet'),
          link('l2', 'r1', 'r2', 'relation'),
          link('l3', 'r2', 'b', 'ethernet'),
        ],
        packets: [pkt('p1', ['a', 'r1', 'r2', 'b'], 'data', { label: 'pacote IP', hopMs: 900 })],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'roteamento salto a salto' }],
    },
    {
      id: 'fisica',
      title: 'Enlace e física: Wi-Fi e cabos',
      basic: [
        'Na base da pilha está o meio físico: os dados (que são números) viram sinais — luz no cabo de fibra, eletricidade no cabo de rede ou ondas de rádio no Wi-Fi.',
        'É por isso que a mesma informação pode viajar por coisas tão diferentes: um fio ou o ar.',
        'No diagrama, o celular conversa por ondas e o computador por cabo — a camada de cima não percebe a diferença.',
      ],
      advanced: [
        {
          title: 'Dois meios, mesma rede',
          paragraphs: [
            'As camadas de cima (IP, TCP, HTTP) funcionam igual em qualquer meio físico. Isso é o que torna a rede flexível.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 130, y: 220, kind: 'phone', label: 'Celular' },
          { id: 'ap', x: 380, y: 220, kind: 'node', label: 'Ponto de acesso' },
          { id: 'pc', x: 130, y: 450, kind: 'computer', label: 'Computador' },
          { id: 'sw', x: 380, y: 450, kind: 'node', label: 'Switch' },
        ],
        links: [
          link('l1', 'phone', 'ap', 'wifi', 'ondas'),
          link('l2', 'pc', 'sw', 'ethernet', 'cabo'),
        ],
        packets: [
          pkt('p1', ['phone', 'ap'], 'data', { label: 'dados', hopMs: 900 }),
          pkt('p2', ['pc', 'sw'], 'data', { label: 'dados', hopMs: 900, offsetMs: 1200 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-wifi)', label: 'sem fio (ondas de rádio)' },
        { swatch: 'var(--c-eth)', label: 'com fio (cabo)' },
      ],
    },
  ],
}
