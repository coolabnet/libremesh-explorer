import type {
  CloudSpec,
  Lesson,
  LinkSpec,
  PacketSpec,
} from './types'

// ---------------------------------------------------------------- helpers

const link = (
  id: string,
  from: string,
  to: string,
  kind: LinkSpec['kind'],
  label?: string,
): LinkSpec => ({ id, from, to, kind, label })

const pkt = (
  id: string,
  route: string[],
  kind: PacketSpec['kind'],
  opts: Partial<PacketSpec> = {},
): PacketSpec => ({ id, route, kind, ...opts })

// ---------------------------------------------------------------- conteúdo

export const pirania: Lesson = {
  id: 'pirania',
  order: 3,
  title: 'Pirania: portal cativo e vouchers',
  subtitle: 'Como a rede comunitária controla o acesso de forma justa',
  blurb:
    'O Pirania é o portal cativo com vouchers do LibreMesh: uma forma simples e compartilhada de dividir o custo da internet e controlar o acesso, rodando direto no roteador.',
  available: true,
  steps: [
    // ------------------------------------------------------------ 1
    {
      id: 'para-que-serve',
      title: 'Para que serve o Pirania?',
      basic: [
        'Numa rede comunitária, uma conexão de internet costuma ser compartilhada por várias pessoas. Alguém precisa pagar essa conta — e o Pirania ajuda a fazer isso de forma justa.',
        'Pirania é um sistema de portal cativo com vouchers: quem tem um voucher acessa a internet; quem não tem é levado para uma página de entrada. Assim, o acesso pode ser ligado à contribuição de cada um.',
        'Ele roda direto no roteador (não precisa de servidor extra) e também pode funcionar sem vouchers — só mostrando informações aos visitantes.',
      ],
      advanced: [
        {
          title: 'Mais do que cobrar',
          paragraphs: [
            'Além de controlar o acesso, o portal pode exibir informações da comunidade (logo, título, texto) — e esse conteúdo é distribuído pela rede via shared-state.',
            'O controle é feito com nftables: quem não está autorizado é interceptado e redirecionado para o portal.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 110, y: 200, kind: 'phone', label: 'Visitante', sub: 'quer usar a internet' },
          { id: 'nA', x: 350, y: 160, kind: 'node', label: 'Nó A', sub: 'rede comunitária' },
          { id: 'gw', x: 640, y: 320, kind: 'gateway', label: 'Gateway', sub: 'roda o Pirania', emphasis: true },
          { id: 'internet', x: 900, y: 320, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'phone', 'nA', 'wifi'),
          link('l2', 'nA', 'gw', 'babel-l3'),
          link('l3', 'gw', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['phone', 'nA', 'gw', 'internet'], 'data', { label: 'acesso?', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-up)', label: 'o gateway decide quem passa para a internet' }],
    },

    // ------------------------------------------------------------ 2
    {
      id: 'portal-cativo',
      title: 'Portal cativo: a portaria',
      basic: [
        'Quando um aparelho que não está autorizado tenta abrir um site, o Pirania intercepta o pedido e o leva para uma “página de entrada” — o portal cativo.',
        'É a mesma ideia daquele Wi-Fi de hotel ou aeroporto que abre uma tela de boas-vindas antes de liberar a internet.',
        'No diagrama, o visitante tenta ir para a internet e acaba sendo redirecionado para o portal da rede.',
      ],
      advanced: [
        {
          title: 'Como a captura funciona',
          paragraphs: [
            'O captive-portal cria regras de nftables: pacotes DNS e HTTP de quem não está autorizado são redirecionados para o portal (portas 59053 e 59080).',
            'Pacotes de quem já está autorizado passam direto; o resto é bloqueado.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 110, y: 200, kind: 'phone', label: 'Visitante', sub: 'sem voucher' },
          { id: 'nA', x: 360, y: 300, kind: 'node', label: 'Nó A' },
          { id: 'portal', x: 640, y: 120, kind: 'server', label: 'Portal', sub: 'página de entrada' },
          { id: 'gw', x: 640, y: 320, kind: 'gateway', label: 'Gateway', sub: 'Pirania', emphasis: true },
          { id: 'internet', x: 900, y: 320, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'phone', 'nA', 'wifi'),
          link('l2', 'nA', 'gw', 'babel-l3'),
          link('l3', 'gw', 'portal', 'relation', 'redireciona'),
          link('l4', 'gw', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['phone', 'nA', 'gw', 'portal'], 'data', { label: 'sem acesso → portal', hopMs: 1000 })],
      },
      legend: [
        { swatch: 'var(--c-rel)', label: 'tráfego não autorizado é redirecionado' },
        { swatch: 'var(--c-up)', label: 'saída para a internet (bloqueada até liberar)' },
      ],
    },

    // ------------------------------------------------------------ 3
    {
      id: 'vouchers',
      title: 'Vouchers: a chave de acesso',
      basic: [
        'Um voucher é uma “chave” de acesso. A administração cria vouchers (cada um com um código secreto e uma duração), e entrega a quem contribui.',
        'O visitante digita o código no portal. O voucher é ativado e ligado ao endereço MAC do aparelho — a partir daí, aquele aparelho tem internet pelo tempo do voucher.',
        'No diagrama, acompanhe o caminho do voucher: da administração ao visitante, até liberar o acesso.',
      ],
      advanced: [
        {
          title: 'O ciclo de vida',
          paragraphs: [
            'Na linha de comando: “voucher add” cria (inativo), “voucher activate” liga a um MAC com o código secreto, “voucher deactivate/invalidate” desativa.',
            'Um voucher pode ser permanente ou ter duração em minutos; a duração só começa a contar na ativação.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'admin', x: 100, y: 300, kind: 'server', label: 'Administração', sub: 'gera o voucher' },
          { id: 'phone', x: 340, y: 300, kind: 'phone', label: 'Visitante', sub: 'digita o código' },
          { id: 'gw', x: 640, y: 300, kind: 'gateway', label: 'Pirania', sub: 'valida e libera', emphasis: true },
          { id: 'internet', x: 900, y: 300, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'admin', 'phone', 'relation', 'entrega o código'),
          link('l2', 'phone', 'gw', 'wifi', 'código'),
          link('l3', 'gw', 'internet', 'uplink', 'liberado'),
        ],
        packets: [
          pkt('p1', ['admin', 'phone'], 'sync', { label: 'voucher', hopMs: 900 }),
          pkt('p2', ['phone', 'gw'], 'data', { label: 'ativa', hopMs: 900, offsetMs: 1200 }),
          pkt('p3', ['gw', 'internet'], 'data', { label: 'internet', hopMs: 900, offsetMs: 2200 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-sync)', label: 'voucher criado e entregue' },
        { swatch: 'var(--c-wifi)', label: 'código digitado e validado' },
        { swatch: 'var(--c-up)', label: 'acesso liberado pelo tempo do voucher' },
      ],
      terminal: {
        chips: ['voucher list', 'voucher add amiga'],
        intro: ['Experimente listar e criar vouchers (simulado).'],
      },
    },

    // ------------------------------------------------------------ 4
    {
      id: 'base-compartilhada',
      title: 'A base de vouchers é compartilhada',
      basic: [
        'O Pirania não guarda os vouchers num único lugar: a base de vouchers é sincronizada entre todos os nós via shared-state.',
        'Isso significa que você pode criar ou validar um voucher em qualquer nó da rede, e ele vale em todos os outros. Sem servidor central.',
        'No diagrama, repare no estado “vouchers” circulando entre os nós — e no visitante ativando em qualquer um deles.',
      ],
      advanced: [
        {
          title: 'Publicação e consumo',
          paragraphs: [
            'Um publicador (shared-state-publish_vouchers) insere a base local no shared-state; um gancho (generate_vouchers) traz vouchers novos ou atualizados para a base local.',
            'É por isso que a administração também aparece integrada ao lime-app, em qualquer nó.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 90, y: 230, kind: 'phone', label: 'Visitante', sub: 'ativa em qualquer nó' },
          { id: 'nA', x: 300, y: 150, kind: 'node', label: 'Nó A' },
          { id: 'nB', x: 470, y: 110, kind: 'node', label: 'Nó B' },
          { id: 'nC', x: 480, y: 300, kind: 'node', label: 'Nó C' },
          { id: 'nD', x: 260, y: 390, kind: 'node', label: 'Nó D' },
        ],
        links: [
          link('l1', 'phone', 'nA', 'wifi'),
          link('m1', 'nA', 'nB', 'mesh-l2'),
          link('m2', 'nA', 'nD', 'mesh-l2'),
          link('m3', 'nB', 'nC', 'mesh-l2'),
          link('m4', 'nC', 'nD', 'mesh-l2'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['nA', 'nB', 'nC', 'nD'], label: 'base de vouchers · sincronizada' } as CloudSpec,
        ],
        packets: [
          pkt('p1', ['nA', 'nB', 'nC', 'nD', 'nA'], 'sync', { label: 'vouchers', hopMs: 900 }),
          pkt('p2', ['phone', 'nA', 'nB'], 'data', { label: 'ativa', hopMs: 1000, offsetMs: 1500 }),
        ],
      },
      legend: [{ swatch: 'var(--c-sync)', label: 'a base de vouchers viaja pela rede' }],
    },

    // ------------------------------------------------------------ 5
    {
      id: 'read-for-access',
      title: 'Sem vouchers: modo read-for-access',
      basic: [
        'Os vouchers podem ser desativados. Nesse modo, o portal não pede código — ele apenas mostra informações da rede ao visitante.',
        'É útil para quem quer uma rede aberta: o visitante lê um aviso (ou as novidades da comunidade) e, depois de um instante, o acesso é liberado.',
        'No diagrama, o visitante passa pelo portal (só leitura) antes de seguir para a internet.',
      ],
      advanced: [
        {
          title: 'A contagem de 15 segundos',
          paragraphs: [
            'No modo read-for-access, o portal exibe as informações e uma contagem de 15 segundos; ao final, o visitante clica para continuar e o MAC dele é autorizado.',
            'É o mesmo fluxo do voucher, mas sem código — usado para “informar e liberar”, não para controlar pagamento.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 110, y: 280, kind: 'phone', label: 'Visitante', sub: 'sem código' },
          { id: 'nA', x: 360, y: 280, kind: 'node', label: 'Nó A' },
          { id: 'portal', x: 640, y: 130, kind: 'server', label: 'Portal', sub: 'informações da rede' },
          { id: 'internet', x: 900, y: 400, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'phone', 'nA', 'wifi'),
          link('l2', 'nA', 'portal', 'relation', 'mostra info'),
          link('l3', 'nA', 'internet', 'uplink', 'depois libera'),
        ],
        packets: [
          pkt('p1', ['phone', 'nA', 'portal'], 'data', { label: 'lê a info', hopMs: 900 }),
          pkt('p2', ['phone', 'nA', 'internet'], 'data', { label: 'acesso', hopMs: 1000, offsetMs: 1500 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-rel)', label: 'portal só com informações (sem código)' },
        { swatch: 'var(--c-up)', label: 'acesso liberado após a leitura' },
      ],
    },

    // ------------------------------------------------------------ 6
    {
      id: 'tranca-redes-e-resumo',
      title: 'Tranca Redes e o resumo',
      basic: [
        'Recapitulando: o Pirania é o portal cativo com vouchers do LibreMesh — controla o acesso à internet de forma justa, com a base de vouchers compartilhada pela rede.',
        'Ele ainda tem um modo extra: o Tranca Redes, que restringe o acesso por horário (por exemplo, liberar só sites educativos durante o horário da escola).',
        'No diagrama, o resumo do caminho: visitante → rede mesh → gateway (Pirania) → internet.',
      ],
      advanced: [
        {
          title: 'Tranca Redes, em detalhe',
          paragraphs: [
            'O Tranca Redes é um controle de acesso em camada 2 com horários: MACs autorizados só alcançam destinos de categorias permitidas durante o período configurado.',
            'Vouchers “unrestricted” (sem restrição) ignoram o Tranca. A configuração fica em /etc/config/pirania, seção tranca_redes (dias, horário, categorias).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 110, y: 230, kind: 'phone', label: 'Visitante', sub: 'com voucher' },
          { id: 'nA', x: 340, y: 150, kind: 'node', label: 'Nó A' },
          { id: 'nB', x: 450, y: 300, kind: 'node', label: 'Nó B' },
          { id: 'gw', x: 680, y: 300, kind: 'gateway', label: 'Gateway', sub: 'Pirania', emphasis: true },
          { id: 'internet', x: 900, y: 300, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'phone', 'nA', 'wifi'),
          link('l2', 'nA', 'nB', 'mesh-l2'),
          link('l3', 'nB', 'gw', 'babel-l3'),
          link('l4', 'gw', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['phone', 'nA', 'nB', 'gw', 'internet'], 'data', { label: 'acesso liberado', hopMs: 1000 })],
      },
      legend: [
        { swatch: 'var(--c-wifi)', label: 'visitante autorizado' },
        { swatch: 'var(--c-l3)', label: 'rota até o gateway' },
        { swatch: 'var(--c-up)', label: 'Pirania libera a internet' },
      ],
    },
  ],
}
