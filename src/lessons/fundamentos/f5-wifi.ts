import type { Lesson } from '../types'
import { link, pkt } from './helpers'

export const f5Wifi: Lesson = {
  id: 'fund-wifi',
  order: 5,
  title: 'Wi-Fi e ondas',
  subtitle: 'Como o sem fio funciona: ondas, ponto de acesso, canais e senha',
  blurb:
    'Entenda o que é o Wi-Fi, o papel do ponto de acesso, a diferença entre 2,4 GHz e 5 GHz e por que a rede tem senha.',
  available: true,
  steps: [
    {
      id: 'ondas',
      title: 'Redes sem fio: ondas em vez de cabo',
      basic: [
        'No Wi-Fi, os dados viajam por ondas de rádio — como o rádio e a TV — em vez de um cabo.',
        '“Wi-Fi” é o nome popular do padrão técnico 802.11, que define como essas ondas carregam os dados.',
        'No diagrama, os aparelhos conversam com o ponto de acesso pelo ar.',
      ],
      advanced: [
        {
          title: 'Ondas de rádio',
          paragraphs: [
            'As ondas atravessam paredes até certo ponto, mas perdem força com a distância e com obstáculos.',
            'É por isso que o sinal fica fraco longe do roteador ou atrás de paredes grossas.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'ap', x: 430, y: 300, kind: 'node', label: 'Ponto de acesso', emphasis: true },
          { id: 'phone', x: 130, y: 180, kind: 'phone', label: 'Celular' },
          { id: 'note', x: 130, y: 430, kind: 'computer', label: 'Notebook' },
        ],
        links: [
          link('l1', 'phone', 'ap', 'wifi'),
          link('l2', 'note', 'ap', 'wifi'),
        ],
        packets: [
          pkt('p1', ['phone', 'ap'], 'data', { label: 'ondas', hopMs: 900 }),
          pkt('p2', ['note', 'ap'], 'data', { label: 'ondas', hopMs: 900, offsetMs: 1200 }),
        ],
      },
      legend: [{ swatch: 'var(--c-wifi)', label: 'dados por ondas de rádio' }],
    },
    {
      id: 'ponto-de-acesso',
      title: 'O ponto de acesso (AP)',
      basic: [
        'O ponto de acesso (AP) é o aparelho que cria a rede sem fio: ele “anuncia” o nome da rede (o SSID) e os aparelhos se conectam a ele.',
        'Em casa, o AP geralmente está dentro do roteador — é ele que faz o seu celular “achar” o Wi-Fi.',
        'No diagrama, o AP é o centro, e os aparelhos falam com ele.',
      ],
      advanced: [
        {
          title: 'AP dentro do roteador',
          paragraphs: [
            'Um “roteador de casa” costuma ser várias coisas num aparelho só: modem + roteador + switch + ponto de acesso.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'ap', x: 430, y: 300, kind: 'node', label: 'AP', sub: 'anuncia “RedeLivre”', emphasis: true },
          { id: 'phone', x: 130, y: 150, kind: 'phone', label: 'Celular' },
          { id: 'tablet', x: 130, y: 320, kind: 'phone', label: 'Tablet' },
          { id: 'note', x: 130, y: 480, kind: 'computer', label: 'Notebook' },
        ],
        links: [
          link('l1', 'phone', 'ap', 'wifi'),
          link('l2', 'tablet', 'ap', 'wifi'),
          link('l3', 'note', 'ap', 'wifi'),
        ],
        packets: [pkt('p1', ['note', 'ap', 'phone'], 'data', { label: 'dados', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-wifi)', label: 'todos os clientes falam com o AP' }],
    },
    {
      id: 'frequencias',
      title: 'Canais e frequências (2,4 e 5 GHz)',
      basic: [
        'O Wi-Fi usa duas faixas de frequência: 2,4 GHz e 5 GHz.',
        'O 2,4 GHz alcança mais longe e atravessa melhor as paredes, mas é mais lento e mais “cheio” (muita coisa usa).',
        'O 5 GHz é mais rápido, porém alcança menos. No diagrama, compare os dois.',
      ],
      advanced: [
        {
          title: 'Canais',
          paragraphs: [
            'Dentro de cada faixa há “canais” (faixas menores). Redes vizinhas em canais diferentes interferem menos umas nas outras.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'ap24', x: 300, y: 200, kind: 'node', label: '2,4 GHz', sub: 'alcança longe' },
          { id: 'cl24', x: 120, y: 200, kind: 'phone', label: 'Celular', sub: 'longe' },
          { id: 'ap5', x: 300, y: 440, kind: 'node', label: '5 GHz', sub: 'mais rápido' },
          { id: 'cl5', x: 120, y: 440, kind: 'computer', label: 'Notebook', sub: 'perto' },
        ],
        links: [
          link('l1', 'cl24', 'ap24', 'wifi'),
          link('l2', 'cl5', 'ap5', 'wifi'),
        ],
        packets: [
          pkt('p1', ['cl24', 'ap24'], 'data', { label: 'dados', hopMs: 900 }),
          pkt('p2', ['cl5', 'ap5'], 'data', { label: 'dados', hopMs: 900, offsetMs: 1100 }),
        ],
      },
      legend: [{ swatch: 'var(--c-wifi)', label: 'duas faixas, dois comportamentos' }],
    },
    {
      id: 'seguranca',
      title: 'A senha (WPA)',
      basic: [
        'Sem proteção, qualquer um por perto poderia entrar na sua rede ou bisbilhotar os dados que passam pelo ar.',
        'Por isso o Wi-Fi usa criptografia com senha: os padrões WPA2 e WPA3 embaralham os dados, e só quem tem a senha consegue entrar.',
        'No diagrama, o celular só se conecta depois de “apresentar” a senha.',
      ],
      advanced: [
        {
          title: 'WPA2 e WPA3',
          paragraphs: [
            'O WPA3 é o mais novo e mais seguro. Sempre que possível, prefira redes com senha (e evite redes abertas em locais públicos).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'ap', x: 460, y: 300, kind: 'node', label: 'AP', sub: 'protegido (WPA)', emphasis: true },
          { id: 'phone', x: 160, y: 300, kind: 'phone', label: 'Celular', sub: 'digita a senha' },
        ],
        links: [link('l1', 'phone', 'ap', 'wifi', 'senha')],
        packets: [pkt('p1', ['phone', 'ap'], 'data', { label: 'conexão segura', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-wifi)', label: 'conexão com criptografia (WPA)' }],
    },
  ],
}
