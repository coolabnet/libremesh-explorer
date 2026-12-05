import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f3Ip: Lesson = {
  id: 'fund-ip',
  order: 3,
  title: 'O que é um endereço IP?',
  subtitle: 'Endereço, gateway e máscara — e como ver isso na prática',
  blurb:
    'Entenda o endereço IP (o “CEP” do seu aparelho), o que é o gateway e a máscara de sub-rede — e veja tudo isso com comandos reais no terminal.',
  available: true,
  steps: [
    {
      id: 'endereco',
      title: 'Todo aparelho tem um endereço',
      basic: [
        'Para os dados chegarem ao aparelho certo, cada aparelho tem um endereço: o endereço IP.',
        'Um IPv4 tem 4 números separados por pontos, cada um de 0 a 255. Exemplo: 192.168.0.2.',
        'No diagrama, cada aparelho tem o seu IP — repare nos números embaixo de cada um.',
      ],
      advanced: [
        {
          title: 'IPv4 e IPv6',
          paragraphs: [
            'O IPv4 tem cerca de 4 bilhões de endereços — por isso já existe o IPv6, muito maior.',
            'Há endereços “privados” (usados dentro da sua casa, como 192.168.x.x) e “públicos” (usados na internet).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 300, kind: 'computer', label: 'Computador', sub: '192.168.0.2' },
          { id: 'phone', x: 450, y: 160, kind: 'phone', label: 'Celular', sub: '192.168.0.3' },
          { id: 'router', x: 450, y: 470, kind: 'node', label: 'Roteador', sub: '192.168.0.1' },
        ],
        links: [
          link('l1', 'pc', 'router', 'ethernet'),
          link('l2', 'phone', 'router', 'wifi'),
        ],
        packets: [pkt('p1', ['phone', 'router', 'pc'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-data)', label: 'cada aparelho é identificado pelo IP' }],
    },
    {
      id: 'gateway',
      title: 'O gateway: a porta de saída',
      basic: [
        'Para sair da sua rede e ir à internet, o aparelho envia os dados para o “gateway” — que normalmente é o endereço do seu roteador.',
        'O gateway é a “porta de saída” da sua rede. Tudo o que é para fora passa por ele.',
        'No diagrama, o computador manda o pacote para o gateway, que o leva à internet.',
      ],
      advanced: [
        {
          title: 'Como o aparelho decide',
          paragraphs: [
            'O aparelho usa a máscara de sub-rede para decidir: se o destino está na mesma rede, vai direto; se não, vai para o gateway.',
            'No exemplo, 192.168.0.1 é o gateway.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 300, kind: 'computer', label: 'Seu PC', sub: '192.168.0.2' },
          { id: 'router', x: 440, y: 300, kind: 'node', label: 'Gateway', sub: '192.168.0.1', emphasis: true },
          { id: 'internet', x: 780, y: 300, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'pc', 'router', 'ethernet', 'vai para o gateway'),
          link('l2', 'router', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['pc', 'router', 'internet'], 'data', { label: 'sai da rede', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'o gateway leva o tráfego para fora' }],
    },
    {
      id: 'mascara',
      title: 'A máscara de sub-rede (de leve)',
      basic: [
        'A máscara de sub-rede diz quais endereços estão na mesma rede que você — e quais precisam passar pelo gateway.',
        'Uma máscara comum é 255.255.255.0. Com ela, tudo que começa com 192.168.0 está na sua rede; o resto está fora.',
        'No diagrama, os aparelhos dentro da nuvem estão na mesma rede; o servidor está fora.',
      ],
      advanced: [
        {
          title: 'A notação /24',
          paragraphs: [
            '“192.168.0.0/24” é outra forma de escrever a máscara 255.255.255.0 — o /24 indica os 24 primeiros bits fixos.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 220, kind: 'computer', label: 'PC', sub: '192.168.0.2' },
          { id: 'phone', x: 140, y: 420, kind: 'phone', label: 'Celular', sub: '192.168.0.3' },
          { id: 'router', x: 320, y: 320, kind: 'node', label: 'Gateway', sub: '192.168.0.1' },
          { id: 'srv', x: 780, y: 300, kind: 'server', label: 'Servidor', sub: 'fora da sua rede' },
        ],
        links: [
          link('l1', 'pc', 'router', 'ethernet'),
          link('l2', 'phone', 'router', 'wifi'),
          link('l3', 'router', 'srv', 'uplink'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['pc', 'phone', 'router'], label: 'sua rede 192.168.0.0/24' },
        ],
        packets: [pkt('p1', ['pc', 'router', 'srv'], 'data', { label: 'fora → gateway', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'destino fora da rede passa pelo gateway' }],
    },
    {
      id: 'na-pratica',
      title: 'Na prática: veja o seu IP',
      basic: [
        'Dá para ver tudo isso com comandos reais. Experimente no terminal ao lado:',
        '“ip addr” mostra o seu endereço IP; “ip route” mostra o gateway; “ping” testa se algo na rede responde.',
      ],
      advanced: [
        {
          title: 'E no seu computador?',
          paragraphs: [
            'No Windows, o comando é “ipconfig”. No Linux/macOS, “ip addr” ou “ifconfig”. O gateway aparece como “Gateway Padrão” / “default via”.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'pc', x: 140, y: 300, kind: 'computer', label: 'Seu PC', sub: '192.168.0.2' },
          { id: 'router', x: 440, y: 300, kind: 'node', label: 'Gateway', sub: '192.168.0.1' },
          { id: 'internet', x: 780, y: 300, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'pc', 'router', 'ethernet'),
          link('l2', 'router', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['pc', 'router', 'internet'], 'data', { label: 'ping', hopMs: 1000 })],
      },
      terminal: {
        chips: ['ip addr', 'ip route', 'ping 8.8.8.8'],
        intro: ['Veja seu IP, o gateway e teste a conexão:'],
      },
    },
  ],
}
