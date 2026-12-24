export interface GlossaryTerm {
  term: string
  definition: string
  /**
   * formas do termo a marcar no texto das lições; sem isso, vale o próprio termo.
   * Lista vazia: o termo não é marcado (comum ou ambíguo demais).
   */
  match?: string[]
  /** lições em que a palavra tem outro sentido */
  notIn?: string[]
}

export interface GlossaryGroup {
  category: string
  terms: GlossaryTerm[]
}

export const glossary: GlossaryGroup[] = [
  {
    category: 'Redes (básico)',
    terms: [
      {
        term: 'Rede de computadores',
        match: [],
        definition: 'Dois ou mais aparelhos trocando informação entre si, com ou sem fio.',
      },
      {
        term: 'Cliente',
        match: ['cliente', 'clientes'],
        definition: 'O aparelho que pede algo na rede (ex.: o seu celular pedindo uma página).',
      },
      {
        term: 'Servidor',
        match: ['servidor', 'servidores'],
        definition: 'O aparelho que responde aos pedidos (ex.: onde o site está guardado).',
      },
      {
        term: 'Ponto a ponto (P2P)',
        match: ['ponto a ponto', 'P2P'],
        definition: 'Aparelhos que se comunicam diretamente, sem um servidor central no meio.',
      },
      {
        term: 'LAN',
        definition: 'Rede local, pequena (a rede da sua casa ou escola).',
      },
      {
        term: 'WAN',
        definition: 'Rede de longa distância, que liga redes menores (a Internet é a maior WAN).',
      },
      {
        term: 'Internet',
        match: [],
        definition: 'A rede mundial de computadores — na prática, uma rede de redes.',
      },
      {
        term: 'Pacote',
        notIn: ['por-que-libremesh', 'autoconfiguracao', 'interfaces-de-rede'],
        match: ['pacote', 'pacotes'],
        definition: 'Um pedacinho dos seus dados que viaja sozinho pela rede, com endereço de origem e destino.',
      },
      {
        term: 'Roteador',
        match: ['roteador', 'roteadores'],
        definition: 'Equipamento que encaminha pacotes entre redes, escolhendo o melhor caminho.',
      },
      {
        term: 'Switch',
        definition: 'Equipamento que distribui a rede com fio dentro de um lugar (liga os cabos).',
      },
      {
        term: 'Modem',
        match: ['modem', 'modems'],
        definition: 'Equipamento que converte o sinal do provedor (fibra, cabo, telefone) em rede.',
      },
      {
        term: 'Ponto de acesso (AP)',
        match: ['ponto de acesso', 'pontos de acesso', 'AP', 'APs'],
        definition: 'O aparelho (ou função) que cria a rede Wi-Fi para os clientes se conectarem.',
      },
      {
        term: 'Modelo OSI',
        definition: 'Um modelo em 7 camadas que organiza como a comunicação acontece, do cabo ao aplicativo.',
      },
      {
        term: 'TCP/IP',
        definition: 'O conjunto de protocolos que a internet usa de verdade, organizado em camadas.',
      },
      {
        term: 'Porta (de rede)',
        match: ['porta 80', 'porta 443', 'porta 53', 'portas 80, 443 e 53'],
        definition: 'Número que indica com qual serviço de um aparelho se quer falar (ex.: 443 para sites com HTTPS).',
      },
      {
        term: 'Firewall',
        definition: 'Lista de regras que decide se cada pacote passa, é barrado ou é desviado.',
      },
      {
        term: 'HTTP',
        definition: 'O protocolo da web: o que o navegador usa para pedir páginas.',
      },
      {
        term: 'DNS',
        definition: 'O serviço que traduz nomes (ex.: coolab.org) em endereços IP.',
      },
      {
        term: 'Par trançado',
        definition: 'O cabo de rede comum (Ethernet): 8 fios de cobre em 4 pares trançados.',
      },
      {
        term: 'RJ45',
        definition: 'O conector de 8 contatos na ponta do cabo de rede.',
      },
      {
        term: 'Patch panel',
        definition: 'Painel onde chegam os cabos do prédio; dali, cabos curtos vão ao switch.',
      },
      {
        term: 'Fibra óptica',
        match: ['fibra óptica', 'fibra', 'fibras'],
        definition: 'Fio de vidro ou plástico que leva dados em forma de luz, a longas distâncias.',
      },
      {
        term: 'Monomodo',
        definition: 'Fibra de núcleo muito fino, com um só caminho para a luz: longas distâncias.',
      },
      {
        term: 'Multimodo',
        definition: 'Fibra de núcleo mais largo, com vários caminhos para a luz: trechos curtos.',
      },
      {
        term: 'Wi-Fi (802.11)',
        match: ['Wi-Fi', '802.11'],
        definition: 'O padrão das redes sem fio que ligam celulares e computadores.',
      },
      {
        term: 'Canal / frequência',
        match: ['canais', 'frequência'],
        definition: 'A “faixa” do espectro em que o Wi-Fi transmite (2,4 GHz ou 5 GHz).',
      },
    ],
  },
  {
    category: 'Fundamentos',
    terms: [
      {
        term: 'Firmware',
        match: ['firmware', 'firmwares'],
        definition:
          'O sistema operacional embutido dentro do roteador. Ele decide tudo o que o aparelho pode fazer.',
      },
      {
        term: 'Factory (imagem)',
        match: [],
        definition: 'O arquivo usado para trocar o firmware de fábrica do roteador pelo OpenWrt, na primeira vez.',
      },
      {
        term: 'Sysupgrade',
        match: [],
        definition: 'O arquivo (e o comando) usado para trocar o firmware de um roteador que já tem OpenWrt.',
      },
      {
        term: 'Memória flash',
        match: [],
        definition: 'Onde o firmware fica gravado, mesmo com o roteador desligado. Também se diz “flashear” para gravar um firmware.',
      },
      {
        term: 'SHA256',
        match: [],
        definition: 'Uma “impressão digital” do arquivo. Se a do seu download é igual à publicada, ele chegou inteiro.',
      },
      {
        term: 'TFTP',
        match: [],
        definition: 'Um jeito muito simples de transferir arquivos pela rede. Alguns roteadores o usam para se recuperar.',
      },
      {
        term: 'Software livre',
        definition:
          'Software cujo código é aberto: qualquer pessoa pode ver, modificar e distribuir.',
      },
      {
        term: 'OpenWrt',
        definition:
          'Um Linux livre para roteadores. É a base sobre a qual o LibreMesh é construído.',
      },
      {
        term: 'LibreMesh',
        definition:
          'Conjunto de pacotes sobre o OpenWrt que transforma roteadores comuns nos nós de uma rede mesh comunitária.',
      },
      {
        term: 'Nó (node)',
        match: ['nó', 'nós'],
        definition: 'Cada aparelho (roteador) que faz parte da rede mesh.',
      },
      {
        term: 'Rede mesh',
        match: ['rede mesh', 'redes mesh', 'mesh'],
        definition:
          'Rede em que todos os nós roteiam o tráfego uns dos outros, sem um ponto central.',
      },
    ],
  },
  {
    category: 'Interfaces',
    terms: [
      {
        term: 'Interface de rede',
        notIn: ['por-que-libremesh', 'cliente-ate-a-internet'],
        match: ['interface de rede', 'interfaces de rede', 'interface', 'interfaces'],
        definition:
          'Qualquer “porta” — física ou virtual — por onde os dados entram e saem de um nó.',
      },
      {
        term: 'wlan0 / wlan1',
        match: ['wlan0', 'wlan1'],
        definition: 'Os rádios Wi-Fi do aparelho (2,4 GHz e 5 GHz, respectivamente).',
      },
      {
        term: 'VAP',
        match: ['VAP', 'VAPs'],
        definition:
          'Interface virtual do Wi-Fi: o mesmo rádio “fatia” em vários usos ao mesmo tempo (ex.: wlan0-ap e wlan0-mesh).',
      },
      {
        term: '802.11s',
        definition:
          'Padrão de rede mesh em camada 2, usado nas ligações entre os nós.',
      },
      {
        term: 'br-lan',
        definition:
          'A ponte (bridge) que junta as interfaces numa única rede local.',
      },
      {
        term: 'bat0',
        definition: 'A interface lógica criada pelo batman-adv.',
      },
      {
        term: 'MAC',
        match: ['MAC', 'MACs'],
        definition: 'O endereço físico único de cada aparelho de rede.',
      },
      {
        term: 'IP',
        match: ['IP', 'IPs'],
        definition: 'O endereço lógico que identifica um aparelho na rede.',
      },
    ],
  },
  {
    category: 'Camadas e protocolos',
    terms: [
      {
        term: 'Camada 2 (L2)',
        match: ['camada 2', 'L2'],
        definition:
          'Nível de enlace: cuida da comunicação entre vizinhos diretos — e, com o batman-adv, da “nuvem” inteira.',
      },
      {
        term: 'Camada 3 (L3)',
        match: ['camada 3', 'L3'],
        definition:
          'Nível de rede: cuida do roteamento entre redes diferentes (com o Babel).',
      },
      {
        term: 'batman-adv',
        definition:
          'Protocolo de roteamento mesh em camada 2. Faz vários nós parecerem uma única LAN.',
      },
      {
        term: 'Babel',
        definition:
          'Protocolo de roteamento em camada 3. Conecta nuvens diferentes e escolhe o caminho até o gateway.',
      },
      {
        term: 'DHCP',
        definition: 'Protocolo que entrega endereços IP automaticamente aos clientes.',
      },
      {
        term: 'Anycast',
        definition:
          'Endereço compartilhado por vários dispositivos ao mesmo tempo.',
      },
      {
        term: 'anygw',
        definition:
          'A interface do “gateway qualquer” (anycast) que dá o mesmo endereço de saída a todos os clientes da nuvem.',
      },
    ],
  },
  {
    category: 'Rede',
    terms: [
      {
        term: 'Nuvem (cloud)',
        notIn: ['fund-internet', 'fund-ip'],
        match: ['nuvem', 'nuvens'],
        definition:
          'Grupo de nós que compartilham o mesmo SSID e formam uma única LAN na camada 2.',
      },
      {
        term: 'SSID',
        definition: 'O nome da rede Wi-Fi que aparece no seu aparelho.',
      },
      {
        term: 'Gateway',
        match: ['gateway', 'gateways'],
        definition: 'O aparelho que serve de saída da rede para a internet.',
      },
      {
        term: 'Lease',
        match: ['lease', 'leases'],
        definition: 'A concessão de um endereço IP a um cliente, por um tempo.',
      },
    ],
  },
  {
    category: 'Autoconfiguração',
    terms: [
      {
        term: 'Zero-config (autoconfiguração)',
        match: ['zero-config'],
        definition:
          'A capacidade do nó se configurar e se juntar à rede sozinho, ao ser ligado.',
      },
      {
        term: 'lime-config',
        definition:
          'O comando que gera a configuração do nó a partir de camadas (lime-defaults, lime-community, lime-node).',
      },
      {
        term: 'first-boot-wizard',
        definition:
          'Escaneia as redes LibreMesh ao redor e junta o nó novo a elas automaticamente.',
      },
      {
        term: 'shared-state',
        definition:
          'Mecanismo que compartilha dados entre os nós, sem servidor central.',
      },
      {
        term: 'CRDT',
        definition:
          'Estrutura de dados replicada que se sincroniza e resolve conflitos sozinha.',
      },
    ],
  },
  {
    category: 'Pirania',
    terms: [
      {
        term: 'Pirania',
        definition:
          'Portal cativo com vouchers do LibreMesh, para controlar o acesso à internet.',
      },
      {
        term: 'Portal cativo',
        definition:
          'Página que intercepta o tráfego de quem não está autorizado e o redireciona para uma tela de entrada.',
      },
      {
        term: 'Voucher',
        match: ['voucher', 'vouchers'],
        definition:
          'Código de acesso que, quando ativado, libera a internet para um aparelho.',
      },
      {
        term: 'Tranca Redes',
        definition:
          'Controle de acesso por horário (ex.: liberar só sites educativos durante o horário da escola).',
      },
      {
        term: 'nftables',
        definition:
          'O firewall do Linux usado pelo Pirania para capturar e filtrar o tráfego.',
      },
    ],
  },
]
