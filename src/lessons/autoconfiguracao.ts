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

export const autoconfiguracao: Lesson = {
  id: 'autoconfiguracao',
  order: 2,
  title: 'Autoconfiguração e shared-state',
  subtitle: 'Como um nó se integra sozinho e como a rede compartilha dados',
  blurb:
    'Um nó LibreMesh se configura sozinho ao ligar (zero-config) e a rede inteira compartilha dados sem servidor central (shared-state). Veja como isso funciona por dentro.',
  available: true,
  steps: [
    // ------------------------------------------------------------ 1
    {
      id: 'zero-config',
      title: 'Um nó que se configura sozinho',
      basic: [
        'A grande ideia do LibreMesh é o “zero-config”: você instala o firmware, liga o roteador e ele se configura sozinho — detecta o próprio hardware, gera a configuração de rede e se junta aos vizinhos, sem precisar de um especialista.',
        'Isso é o oposto do roteador comum, em que você precisa entrar numa tela e configurar nome, senha, canal e tudo o mais na mão.',
        'No diagrama, um nó novo acabou de ser ligado: repare que ele sozinho detecta a rede ao redor e passa a fazer parte dela.',
      ],
      advanced: [
        {
          title: 'Quem faz a mágica',
          paragraphs: [
            'O pacote lime-system é o núcleo que “articula” todos os módulos do LibreMesh. O comando lime-config roda quando o hardware muda (hotplug) e regenera a configuração.',
            'Os módulos executam nesta ordem: hardware_detection, wireless, network, firewall, system e generic_config.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'newnode', x: 360, y: 320, kind: 'router', label: 'Nó novo', sub: 'recém-ligado', emphasis: true },
          { id: 'nA', x: 720, y: 150, kind: 'node', label: 'Nó A', sub: 'rede existente' },
          { id: 'nB', x: 760, y: 320, kind: 'node', label: 'Nó B', sub: 'rede existente' },
          { id: 'nC', x: 700, y: 480, kind: 'node', label: 'Nó C', sub: 'rede existente' },
        ],
        links: [
          link('l1', 'newnode', 'nA', 'mesh-l2', 'detecta e junta-se'),
          link('l2', 'nA', 'nB', 'mesh-l2'),
          link('l3', 'nB', 'nC', 'mesh-l2'),
          link('l4', 'nA', 'nC', 'mesh-l2'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['nA', 'nB', 'nC'], label: 'rede comunitária existente' } as CloudSpec,
        ],
        packets: [pkt('p1', ['newnode', 'nA', 'nB'], 'data', { label: 'entra na rede', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-l2)', label: 'o nó novo se conecta aos vizinhos sozinho' }],
    },

    // ------------------------------------------------------------ 2
    {
      id: 'camadas-de-config',
      title: 'Como a configuração é montada',
      basic: [
        'A configuração de um nó não é escrita num lugar só: ela é montada fundindo várias “camadas”, da menor para a maior prioridade:',
        'lime-defaults (os padrões) → lime-community (o perfil da sua comunidade) → lime-node (o que vale para este nó). O resultado é gravado em lime-autogen.',
        'É assim que uma mesma imagem de firmware serve para todos os nós, mas cada comunidade (e cada nó) ainda pode ajustar o que precisa.',
      ],
      advanced: [
        {
          title: 'As camadas reais',
          paragraphs: [
            'No /etc/config/ ficam: lime-defaults (não edite), lime-community, lime-<MAC> (específico do aparelho), lime-node e lime-autogen (gerado, não edite). Elas são fundidas da menor para a maior prioridade.',
            'Há opções parametrizáveis: %Mn (um byte do MAC), %Nn (identificador de rede, calculado do hash do ap_ssid) e %H (hostname). É por isso que cada nó gera sozinho nome e endereços únicos.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'defaults', x: 140, y: 160, kind: 'server', label: 'lime-defaults', sub: 'padrões' },
          { id: 'community', x: 140, y: 320, kind: 'server', label: 'lime-community', sub: 'sua comunidade' },
          { id: 'node', x: 140, y: 480, kind: 'server', label: 'lime-node', sub: 'deste nó' },
          { id: 'autogen', x: 520, y: 320, kind: 'server', label: 'lime-autogen', sub: 'gerada automaticamente', emphasis: true },
          { id: 'applied', x: 820, y: 320, kind: 'router', label: 'Nó pronto', sub: 'configuração aplicada' },
        ],
        links: [
          link('l1', 'defaults', 'autogen', 'relation'),
          link('l2', 'community', 'autogen', 'relation'),
          link('l3', 'node', 'autogen', 'relation'),
          link('l4', 'autogen', 'applied', 'relation', 'aplica'),
        ],
        packets: [pkt('p1', ['node', 'autogen', 'applied'], 'data', { label: 'gera e aplica', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-rel)', label: 'camadas que se fundem (da menor à maior prioridade)' }],
      terminal: {
        chips: ['cat /etc/config/lime-community', 'lime-config'],
        intro: ['Veja o perfil da comunidade e regenere a configuração.'],
      },
    },

    // ------------------------------------------------------------ 3
    {
      id: 'first-boot-wizard',
      title: 'Primeira inicialização (first-boot-wizard)',
      basic: [
        'Na primeira vez que liga, o nó procura ao redor por redes LibreMesh já existentes e se junta a elas automaticamente.',
        'Ou seja: para entrar numa rede comunitária, basta que o novo roteador esteja no alcance de um nó que já faz parte dela.',
        'No diagrama, o nó novo “escaneia” a vizinhança e entra na malha sem ninguém digitar nada.',
      ],
      advanced: [
        {
          title: 'Escaneando e juntando',
          paragraphs: [
            'O pacote first-boot-wizard faz exatamente isso: “scans surrounding LibreMesh networks and joins them”.',
            'Ele usa o levantamento de Wi-Fi (survey) para descobrir as redes próximas e adotar os parâmetros certos (SSID, canal, protocolos).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'newnode', x: 250, y: 200, kind: 'router', label: 'Nó novo', sub: 'primeiro boot', emphasis: true },
          { id: 'nA', x: 520, y: 140, kind: 'node', label: 'Nó A', sub: 'rede existente' },
          { id: 'nB', x: 620, y: 300, kind: 'node', label: 'Nó B', sub: 'rede existente' },
          { id: 'nC', x: 490, y: 440, kind: 'node', label: 'Nó C', sub: 'rede existente' },
        ],
        links: [
          link('l1', 'newnode', 'nA', 'mesh-l2', 'detecta e junta-se'),
          link('l2', 'nA', 'nB', 'mesh-l2'),
          link('l3', 'nB', 'nC', 'mesh-l2'),
          link('l4', 'nA', 'nC', 'mesh-l2'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['nA', 'nB', 'nC'], label: 'rede LibreMesh existente' } as CloudSpec,
        ],
        packets: [pkt('p1', ['newnode', 'nA', 'nB', 'nC'], 'data', { label: 'entra na malha', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-l2)', label: 'primeiro boot: escaneia e se junta sozinho' }],
    },

    // ------------------------------------------------------------ 4
    {
      id: 'shared-state',
      title: 'O que é o shared-state?',
      basic: [
        'Depois de entrar na rede, os nós precisam trocar informação entre si — e o LibreMesh faz isso sem nenhum servidor central. Essa peça se chama shared-state.',
        'shared-state é um jeito de cada nó guardar uma “cópia” dos mesmos dados e mantê-los sincronizados. Se um dado muda num nó, ele se espalha para os outros.',
        'No diagrama, veja o “estado” viajando entre os nós e deixando todos com a mesma informação.',
      ],
      advanced: [
        {
          title: 'Um CRDT, na prática',
          paragraphs: [
            'Tecnicamente, o shared-state é um CRDT (Conflict-free Replicated Data Type): uma estrutura que replica dados entre os nós e resolve conflitos sozinha — ideal para uma rede sem centro.',
            'A documentação o descreve como “minimal unsecured CRDT to share light state between nodes”. A sincronização é assíncrona (shared-state-async).',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'nA', x: 260, y: 160, kind: 'node', label: 'Nó A' },
          { id: 'nB', x: 470, y: 110, kind: 'node', label: 'Nó B' },
          { id: 'nC', x: 480, y: 300, kind: 'node', label: 'Nó C' },
          { id: 'nD', x: 260, y: 390, kind: 'node', label: 'Nó D' },
        ],
        links: [
          link('m1', 'nA', 'nB', 'mesh-l2'),
          link('m2', 'nA', 'nD', 'mesh-l2'),
          link('m3', 'nB', 'nC', 'mesh-l2'),
          link('m4', 'nC', 'nD', 'mesh-l2'),
        ],
        clouds: [
          { id: 'c1', nodeIds: ['nA', 'nB', 'nC', 'nD'], label: 'shared-state · dados compartilhados' } as CloudSpec,
        ],
        packets: [
          pkt('p1', ['nA', 'nB', 'nC', 'nD', 'nA'], 'sync', { label: 'estado', hopMs: 900 }),
          pkt('p2', ['nC', 'nD', 'nA'], 'sync', { label: 'estado', hopMs: 1100, offsetMs: 1600 }),
        ],
      },
      legend: [{ swatch: 'var(--c-sync)', label: 'estado que se sincroniza entre os nós' }],
    },

    // ------------------------------------------------------------ 5
    {
      id: 'leases-dhcp',
      title: 'Na prática: as leases de DHCP',
      basic: [
        'Um exemplo concreto: quando um celular se conecta, o nó entrega um endereço IP (uma “lease” de DHCP). Esse dado é compartilhado com os outros nós via shared-state.',
        'Assim, dois nós diferentes nunca entregam o mesmo IP a dois clientes diferentes — não há colisão de endereços na rede.',
        'No diagrama, o Nó A entregou o 10.0.0.2 e avisou o Nó B. Quando outro celular pede um IP ao Nó B, ele entrega o 10.0.0.3.',
      ],
      advanced: [
        {
          title: 'Vários plugins de estado',
          paragraphs: [
            'Existem muitos plugins do shared-state, cada um compartilhando um tipo de dado: dnsmasq_leases, dnsmasq_hosts, network_nodes, node_info, nodes_and_links, bat_hosts, babeld_hosts, wifi_links_info…',
            'É isso que permite ao lime-app mostrar o mapa da rede inteira, por exemplo.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'nA', x: 330, y: 300, kind: 'node', label: 'Nó A' },
          { id: 'nB', x: 720, y: 300, kind: 'node', label: 'Nó B' },
          { id: 'phone1', x: 130, y: 170, kind: 'phone', label: 'Celular 1', sub: 'recebeu 10.0.0.2' },
          { id: 'phone2', x: 130, y: 440, kind: 'phone', label: 'Celular 2', sub: 'recebe 10.0.0.3' },
        ],
        links: [
          link('l1', 'phone1', 'nA', 'wifi'),
          link('l2', 'phone2', 'nB', 'wifi'),
          link('l3', 'nA', 'nB', 'mesh-l2', 'nuvem'),
        ],
        packets: [
          pkt('p1', ['nA', 'nB'], 'sync', { label: 'lease 10.0.0.2', hopMs: 900 }),
          pkt('p2', ['nB', 'phone2'], 'dhcp-reply', { label: '10.0.0.3', hopMs: 900, offsetMs: 1200 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-sync)', label: 'lease compartilhada (sem IP repetido)' },
        { swatch: 'var(--c-dhcp-resp)', label: 'novo IP entregue sem colisão' },
      ],
    },

    // ------------------------------------------------------------ 6
    {
      id: 'memoria-distribuida',
      title: 'A memória distribuída da rede',
      basic: [
        'Juntando tudo: cada nó se configura sozinho, entra na rede e passa a compartilhar estado com os demais — a lista de nós, seus nomes, a qualidade dos enlaces e as leases.',
        'O resultado é uma rede que “se conhece” por inteiro, sem depender de um servidor central que possa cair ou ser controlado por alguém.',
        'É essa memória distribuída que alimenta o mapa do lime-app e, como você verá na próxima lição, o portal cativo do Pirania.',
      ],
      advanced: [
        {
          title: 'Por que isso importa',
          paragraphs: [
            'Sem um ponto central de falha, a rede continua funcionando mesmo que qualquer nó saia do ar. E os dados pertencem à própria comunidade, não a uma empresa.',
            'Próxima parada: lição 3, sobre o Pirania (portal cativo com vouchers), que usa exatamente essa memória distribuída.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 90, y: 200, kind: 'phone', label: 'Você', sub: 'vê o mapa' },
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
          { id: 'c1', nodeIds: ['nA', 'nB', 'nC', 'nD'], label: 'memória distribuída · sem servidor central' } as CloudSpec,
        ],
        packets: [
          pkt('p1', ['nA', 'nB', 'nC', 'nD', 'nA'], 'sync', { label: 'estado', hopMs: 900 }),
          pkt('p2', ['phone', 'nA', 'nB'], 'data', { label: 'consulta', hopMs: 1000, offsetMs: 1500 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-sync)', label: 'estado compartilhado' },
        { swatch: 'var(--c-wifi)', label: 'você consulta o estado da rede' },
      ],
    },
  ],
}
