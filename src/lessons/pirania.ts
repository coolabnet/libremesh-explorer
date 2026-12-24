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
            'O controle é feito com regras de firewall (nftables), que você verá uma a uma nesta lição.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 110, y: 200, kind: 'phone', label: 'Visitante', sub: 'quer usar a internet' },
          { id: 'nA', x: 350, y: 160, kind: 'node', label: 'Nó A', sub: 'roda o Pirania', emphasis: true },
          { id: 'gw', x: 640, y: 320, kind: 'gateway', label: 'Gateway', sub: 'saída da rede' },
          { id: 'internet', x: 900, y: 320, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'phone', 'nA', 'wifi'),
          link('l2', 'nA', 'gw', 'babel-l3'),
          link('l3', 'gw', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['phone', 'nA', 'gw', 'internet'], 'data', { label: 'acesso?', hopMs: 1000 })],
      },
      legend: [{ swatch: 'var(--c-wifi)', label: 'o nó onde a pessoa se conecta decide quem passa' }],
    },

    // ------------------------------------------------------------ 2
    {
      id: 'portal-cativo',
      title: 'Portal cativo: a portaria',
      basic: [
        'Quando um aparelho que não está autorizado tenta abrir um site, o Pirania intercepta o pedido e o leva para uma “página de entrada” — o portal cativo.',
        'É a mesma ideia daquele Wi-Fi de hotel ou aeroporto que abre uma tela de boas-vindas antes de liberar a internet.',
        'No diagrama, o visitante pede um site, mas quem responde é o próprio nó, com um recado: “vá para thisnode.info/portal”.',
      ],
      advanced: [
        {
          title: 'Como a captura funciona',
          paragraphs: [
            'O site pedido por HTTP é desviado para um miniservidor do nó, na porta 59080. Ele responde a qualquer pedido com um redirecionamento (código 302) para a página do portal.',
            'A página do portal fica na rede local, que é sempre liberada. Por isso ela abre mesmo para quem não tem voucher.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 110, y: 200, kind: 'phone', label: 'Visitante', sub: 'sem voucher' },
          { id: 'nA', x: 400, y: 320, kind: 'node', label: 'Nó A', sub: 'Pirania', emphasis: true },
          { id: 'portal', x: 640, y: 120, kind: 'server', label: 'Portal', sub: 'página dentro do nó' },
          { id: 'gw', x: 660, y: 320, kind: 'gateway', label: 'Gateway' },
          { id: 'internet', x: 900, y: 320, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'phone', 'nA', 'wifi'),
          link('l2', 'nA', 'gw', 'babel-l3'),
          link('l3', 'nA', 'portal', 'relation', 'redireciona'),
          link('l4', 'gw', 'internet', 'uplink'),
        ],
        packets: [pkt('p1', ['phone', 'nA', 'portal'], 'data', { label: 'sem acesso → portal', hopMs: 1000 })],
      },
      legend: [
        { swatch: 'var(--c-rel)', label: 'tráfego não autorizado é redirecionado' },
        { swatch: 'var(--c-up)', label: 'saída para a internet (bloqueada até liberar)' },
      ],
    },

    // ------------------------------------------------------------ 3
    {
      id: 'onde-fica-o-firewall',
      title: 'Onde fica o firewall?',
      basic: [
        'Firewall é um porteiro com uma lista de regras: ele olha cada pacote e decide se passa, se é desviado ou se é barrado.',
        'Se você já usou o ufw no Ubuntu, a ideia é a mesma. O ufw é um jeito simplificado de escrever regras; o Pirania escreve direto no nftables, o firewall do próprio Linux.',
        'O porteiro fica em cada nó com Pirania, e só vigia o Wi-Fi dos clientes (wlan0-ap e wlan1-ap). O tráfego que vem de outros nós (wlan0-mesh) passa sem ser verificado.',
      ],
      advanced: [
        {
          title: 'Por que não vigiar tudo?',
          paragraphs: [
            'O pacote que chega de outro nó já foi verificado lá, no Wi-Fi onde o visitante se conectou. Vigiar também a mesh barraria o tráfego de toda a vizinhança.',
            'A consequência: se um nó da rede estiver com o Pirania desligado, quem se conectar a ele navega sem voucher.',
          ],
        },
        {
          title: 'A marca 0x9124714',
          paragraphs: [
            'O Pirania usa duas tabelas. A tabela “bridge pirania” marca com 0x9124714 os pacotes que entram pelo Wi-Fi dos clientes. A tabela “inet pirania” aplica as regras só aos pacotes marcados.',
            'As interfaces vigiadas ficam em /etc/config/pirania, na opção catch_bridged_interfaces.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'v1', x: 110, y: 170, kind: 'phone', label: 'Visitante 1', sub: 'entra por wlan0-ap' },
          { id: 'nA', x: 380, y: 170, kind: 'node', label: 'Nó A', sub: 'firewall do Nó A', emphasis: true },
          { id: 'v2', x: 110, y: 450, kind: 'phone', label: 'Visitante 2', sub: 'entra por wlan0-ap' },
          { id: 'nB', x: 380, y: 450, kind: 'node', label: 'Nó B', sub: 'firewall do Nó B', emphasis: true },
          { id: 'gw', x: 660, y: 310, kind: 'gateway', label: 'Gateway', sub: 'não verifica de novo' },
          { id: 'internet', x: 900, y: 310, kind: 'internet', label: 'Internet' },
        ],
        links: [
          link('l1', 'v1', 'nA', 'wifi'),
          link('l2', 'v2', 'nB', 'wifi'),
          link('l3', 'nA', 'nB', 'mesh-l2'),
          link('l4', 'nA', 'gw', 'mesh-l2'),
          link('l5', 'nB', 'gw', 'mesh-l2'),
          link('l6', 'gw', 'internet', 'uplink'),
        ],
        packets: [
          pkt('p1', ['v1', 'nA', 'gw', 'internet'], 'data', { label: 'autorizado', hopMs: 1000 }),
          pkt('p2', ['v2', 'nB'], 'roam', { label: 'sem voucher: para aqui', hopMs: 1500 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-wifi)', label: 'Wi-Fi dos clientes: vigiado' },
        { swatch: 'var(--c-l2)', label: 'mesh entre os nós: não vigiada' },
      ],
    },

    // ------------------------------------------------------------ 4
    {
      id: 'regra-por-regra',
      title: 'Regra por regra: o que acontece com cada pacote',
      basic: [
        'O firewall lê as regras de cima para baixo. A primeira que combina com o pacote decide o que fazer; as que vêm depois, naquela etapa, nem são lidas.',
        'Use o simulador: escolha quem envia e qual pacote, e veja a descida até o resultado. Comece pelo visitante sem voucher.',
        'Compare “Site http://” com “Site https://”: o primeiro é desviado para o portal; o segundo é recusado.',
        'Repare na ordem: a rede local e o DHCP vêm antes de tudo. Sem isso, o visitante não teria IP nem conseguiria abrir o portal.',
      ],
      advanced: [
        {
          title: 'E no ufw?',
          paragraphs: [
            'O botão “Parecido no ufw” mostra a comparação. Ela é só didática: não rode esses comandos no nó, porque o OpenWrt não usa ufw.',
            'Aceitar, bloquear e recusar têm comandos parecidos. Já filtrar por MAC e desviar portas não têm comando no ufw, e são justamente o coração do Pirania.',
          ],
        },
        {
          title: 'drop, reject e redirect',
          paragraphs: [
            'drop descarta em silêncio: o aplicativo fica esperando. reject avisa que recusou: o erro aparece na hora. redirect entrega o pacote a outra porta do próprio nó.',
            'O HTTPS é recusado, e não desviado, porque a criptografia impede o nó de se passar pelo site. Sem isso, o navegador mostraria um alerta de certificado inválido.',
          ],
        },
        {
          title: 'O que foi simplificado',
          paragraphs: [
            'O simulador não mostra as regras de IPv6 nem a de DNS na saída. O código completo está em /usr/bin/captive-portal, no nó.',
          ],
        },
      ],
      firewall: {
        sources: ['sem-voucher', 'com-voucher', 'outro-no'],
        packets: ['http', 'https', 'dns', 'dhcp', 'portal', 'jogo'],
      },
      terminal: {
        chips: ['nft list chain inet pirania pirania_prerouting', 'nft list chain inet pirania pirania_forward'],
        intro: ['Veja as mesmas regras como aparecem no nó (simulado).'],
      },
    },

    // ------------------------------------------------------------ 5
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
          { id: 'gw', x: 640, y: 300, kind: 'node', label: 'Nó com Pirania', sub: 'valida e libera', emphasis: true },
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

    // ------------------------------------------------------------ 6
    {
      id: 'voucher-no-firewall',
      title: 'O que o voucher muda no firewall',
      basic: [
        'Ativar um voucher não cria nenhuma regra nova. O Pirania só inclui o MAC do aparelho numa lista chamada pirania-auth-macs.',
        'Antes: pirania-auth-macs = { }. Depois: pirania-auth-macs = { 00:11:22:33:44:55 }.',
        'A regra “o MAC está na lista de autorizados?” já existia. Agora a resposta é “sim”, e o pacote é aceito antes de chegar às regras de desvio e bloqueio.',
        'No simulador, alterne entre visitante com e sem voucher e veja em que ponto os caminhos se separam.',
      ],
      advanced: [
        {
          title: 'Quando a lista é atualizada',
          paragraphs: [
            'Ao ativar um voucher, o nó roda “captive-portal update”, que refaz a lista na hora. O mesmo comando roda a cada 10 minutos, e é assim que vouchers vencidos saem dela.',
          ],
        },
        {
          title: 'Limites de usar o MAC',
          paragraphs: [
            'Muitos celulares usam um MAC aleatório por rede. Se o MAC mudar, o firewall vê um aparelho desconhecido e o portal aparece de novo.',
            'Um MAC também pode ser copiado por outra pessoa. O Pirania serve para organizar a divisão do acesso, não é uma barreira de segurança forte.',
          ],
        },
      ],
      firewall: {
        sources: ['com-voucher', 'sem-voucher'],
        packets: ['https', 'http', 'jogo'],
      },
      terminal: {
        chips: ['voucher activate ZRJUXN 00:11:22:33:44:55', 'nft list set inet pirania pirania-auth-macs'],
        intro: ['Ative um voucher e depois veja a lista de MACs autorizados (simulado).'],
      },
    },

    // ------------------------------------------------------------ 7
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
            'Só a base de vouchers é compartilhada. As regras de firewall são de cada nó.',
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

    // ------------------------------------------------------------ 8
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
            'No firewall, o efeito é o mesmo do voucher: o MAC entra na lista pirania-auth-macs. Por padrão, ele fica lá por 15 minutos.',
            'Este é o modo padrão do Pirania. Para exigir vouchers, é preciso ativar a opção with_vouchers.',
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

    // ------------------------------------------------------------ 9
    {
      id: 'tranca-redes',
      title: 'Tranca Redes: regras com horário',
      basic: [
        'O Tranca Redes restringe o acesso por horário, até para quem tem voucher. A comunidade escolhe os dias, as horas e as categorias que continuam liberadas.',
        'Fora do horário, valem as regras que você já viu. Dentro dele, o Pirania troca as regras de saída: o MAC autorizado só alcança os destinos das categorias liberadas.',
        'Quem tem um voucher sem restrição não é afetado. No simulador, o horário está ativo: compare o WhatsApp com um site comum.',
      ],
      advanced: [
        {
          title: 'A configuração',
          paragraphs: [
            'Fica em /etc/config/pirania, na seção tranca_redes. O padrão é das 20:00 às 07:00, de segunda a sexta, com a categoria “messenger” liberada, mas o recurso vem desativado.',
            'Cada categoria é uma lista de faixas de IP baixada de um endereço da web. O firewall compara IPs, não nomes de sites.',
          ],
        },
        {
          title: 'Quem liga e desliga',
          paragraphs: [
            'O tranca-redes-scheduler roda a cada minuto e confere o relógio. Quando o horário começa ou termina, o Pirania refaz as regras.',
          ],
        },
      ],
      firewall: {
        mode: 'tranca',
        sources: ['com-voucher', 'irrestrito', 'sem-voucher'],
        packets: ['mensageiro', 'https'],
      },
    },

    // ------------------------------------------------------------ 10
    {
      id: 'resumo',
      title: 'Resumo: o caminho até a internet',
      basic: [
        'O visitante se conecta ao Wi-Fi de um nó. O firewall desse nó confere o MAC em cada nova conexão.',
        'Sem autorização, o HTTP vai para o portal, o HTTPS é recusado e o resto é bloqueado. Com autorização, o pacote segue pela mesh até o gateway e a internet.',
        'O voucher apenas põe o MAC na lista. A base de vouchers é compartilhada por todos os nós, mas cada nó aplica as próprias regras.',
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 110, y: 230, kind: 'phone', label: 'Visitante', sub: 'com voucher' },
          { id: 'nA', x: 310, y: 150, kind: 'node', label: 'Nó A', sub: 'Pirania confere o MAC', emphasis: true },
          { id: 'nB', x: 480, y: 300, kind: 'node', label: 'Nó B' },
          { id: 'gw', x: 680, y: 300, kind: 'gateway', label: 'Gateway', sub: 'saída da rede' },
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
        { swatch: 'var(--c-up)', label: 'saída para a internet' },
      ],
    },
  ],
}
