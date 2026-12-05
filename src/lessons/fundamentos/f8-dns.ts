import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f8Dns: Lesson = {
  id: 'fund-dns',
  order: 8,
  title: 'DNS em detalhe',
  subtitle: 'Como um nome vira endereço: hierarquia, resolução e cache',
  blurb:
    'Entenda como o DNS traduz nomes (coolab.org) em IPs: a hierarquia dos nomes, o caminho da resolução e por que o cache deixa tudo mais rápido.',
  available: true,
  steps: [
    {
      id: 'nomes-e-numeros',
      title: 'Nomes e números',
      basic: [
        'As pessoas lembram nomes (coolab.org); os computadores usam números (o IP). O DNS é o “catálogo” que liga um ao outro.',
        'Quando você digita um endereço no navegador, ele pergunta ao DNS: “qual é o IP deste nome?”.',
        'Sem o DNS, você teria que decorar o IP de cada site.',
      ],
      advanced: [
        {
          title: 'A consulta',
          paragraphs: [
            'A pergunta “nome → IP” se chama resolução de nomes. O serviço que responde é o servidor DNS.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 300, kind: 'computer', label: 'Você', sub: 'digita coolab.org' },
          { id: 'dns', x: 470, y: 300, kind: 'server', label: 'DNS', sub: 'nome → IP', emphasis: true },
          { id: 'web', x: 780, y: 300, kind: 'server', label: 'Site', sub: '123.45.67.89' },
        ],
        links: [
          link('l1', 'pc', 'dns', 'relation', 'qual o IP?'),
          link('l2', 'dns', 'web', 'uplink', 'o IP é…'),
        ],
        packets: [
          pkt('p1', ['pc', 'dns'], 'data', { label: 'coolab.org?', hopMs: 900 }),
          pkt('p2', ['dns', 'pc'], 'data', { label: '123.45.67.89', hopMs: 900, offsetMs: 1200, color: 'var(--c-dhcp-resp)' }),
        ],
      },
      legend: [{ swatch: 'var(--c-dhcp-resp)', label: 'a resposta com o IP' }],
    },
    {
      id: 'hierarquia',
      title: 'A hierarquia dos nomes',
      basic: [
        'Os nomes são organizados em camadas, da direita para a esquerda. Em www.coolab.org: “org” é o domínio de topo (TLD), “coolab” é o domínio, e “www” é um subdomínio.',
        'No topo de tudo há a “raiz” (o ponto invisível no fim de todo nome).',
        'No diagrama, o nome vai da raiz até o subdomínio.',
      ],
      advanced: [
        {
          title: 'TLDs',
          paragraphs: [
            'Os TLDs são “.org”, “.com”, “.br”, “.net”… O “.br” tem ainda subníveis como “.edu.br”.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'raiz', x: 500, y: 100, kind: 'server', label: 'Raiz', sub: '“.”' },
          { id: 'org', x: 500, y: 220, kind: 'server', label: 'org', sub: 'TLD' },
          { id: 'coolab', x: 500, y: 340, kind: 'server', label: 'coolab', sub: 'domínio' },
          { id: 'www', x: 500, y: 460, kind: 'server', label: 'www', sub: 'subdomínio' },
        ],
        links: [
          link('l1', 'raiz', 'org', 'relation'),
          link('l2', 'org', 'coolab', 'relation'),
          link('l3', 'coolab', 'www', 'relation'),
        ],
        packets: [],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'a hierarquia, da raiz ao subdomínio' }],
    },
    {
      id: 'resolucao',
      title: 'Como a resolução acontece',
      basic: [
        'Quando você pede um nome, o DNS do seu provedor pergunta, em sequência: à raiz, ao TLD e, por fim, ao servidor que guarda o domínio.',
        'Cada um aponta para o próximo, até alguém responder o IP. A resposta volta pelo mesmo caminho.',
        'No diagrama, acompanhe a pergunta descendo a hierarquia e a resposta subindo.',
      ],
      advanced: [
        {
          title: 'Resolução recursiva',
          paragraphs: [
            'O DNS do provedor (o “resolvedor”) faz todo esse trabalho por você. Você só pergunta uma vez e recebe a resposta.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 120, y: 300, kind: 'computer', label: 'Você' },
          { id: 'rec', x: 350, y: 300, kind: 'server', label: 'DNS provedor' },
          { id: 'raiz', x: 590, y: 140, kind: 'server', label: 'Raiz' },
          { id: 'tld', x: 730, y: 280, kind: 'server', label: '.org' },
          { id: 'auto', x: 880, y: 430, kind: 'server', label: 'coolab.org' },
        ],
        links: [
          link('l1', 'pc', 'rec', 'relation'),
          link('l2', 'rec', 'raiz', 'relation'),
          link('l3', 'raiz', 'tld', 'relation'),
          link('l4', 'tld', 'auto', 'relation'),
        ],
        packets: [
          pkt('p1', ['pc', 'rec', 'raiz', 'tld', 'auto'], 'data', { label: 'pergunta', hopMs: 900 }),
          pkt('p2', ['auto', 'tld', 'raiz', 'rec', 'pc'], 'data', { label: 'resposta', hopMs: 900, offsetMs: 2000, color: 'var(--c-dhcp-resp)' }),
        ],
      },
      legend: [
        { swatch: 'var(--c-data)', label: 'a pergunta desce' },
        { swatch: 'var(--c-dhcp-resp)', label: 'a resposta sobe' },
      ],
    },
    {
      id: 'cache',
      title: 'O cache acelera',
      basic: [
        'Depois da primeira consulta, o DNS guarda a resposta por um tempo — isso se chama cache.',
        'Na próxima vez que você pedir o mesmo nome, a resposta vem na hora, sem percorrer a hierarquia de novo.',
        'No diagrama, a segunda pergunta é respondida direto pelo DNS local.',
      ],
      advanced: [
        {
          title: 'TTL',
          paragraphs: [
            'Cada resposta tem um “tempo de vida” (TTL). Depois que expira, o DNS pergunta de novo para garantir que o IP não mudou.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 300, kind: 'computer', label: 'Você' },
          { id: 'rec', x: 460, y: 300, kind: 'server', label: 'DNS local', sub: 'com cache', emphasis: true },
          { id: 'web', x: 780, y: 300, kind: 'server', label: 'coolab.org' },
        ],
        links: [
          link('l1', 'pc', 'rec', 'relation', 'pergunta'),
          link('l2', 'rec', 'web', 'uplink', 'só na 1ª vez'),
        ],
        packets: [
          pkt('p1', ['pc', 'rec'], 'data', { label: 'nome?', hopMs: 800 }),
          pkt('p2', ['rec', 'pc'], 'data', { label: 'IP (do cache)', hopMs: 800, offsetMs: 1000, color: 'var(--c-dhcp-resp)' }),
        ],
      },
      legend: [{ swatch: 'var(--c-dhcp-resp)', label: 'resposta instantânea do cache' }],
    },
    {
      id: 'na-pratica',
      title: 'Na prática: consulte o DNS',
      basic: [
        'Dá para consultar o DNS na mão, com o comando “nslookup”. Ele pergunta o IP de um nome.',
        'Experimente no terminal ao lado: pergunte o IP de coolab.org e de libremesh.org.',
      ],
      advanced: [
        {
          title: 'Outras ferramentas',
          paragraphs: [
            'Há também o “host” e o “dig” (este último, mais detalhado).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 300, kind: 'computer', label: 'Você' },
          { id: 'dns', x: 460, y: 300, kind: 'server', label: 'DNS' },
          { id: 'web', x: 780, y: 300, kind: 'server', label: 'coolab.org' },
        ],
        links: [
          link('l1', 'pc', 'dns', 'relation'),
          link('l2', 'dns', 'web', 'uplink'),
        ],
        packets: [],
      },
      terminal: {
        chips: ['nslookup coolab.org', 'nslookup libremesh.org'],
        intro: ['Consulte o IP de um nome (simulado):'],
      },
    },
  ],
}
