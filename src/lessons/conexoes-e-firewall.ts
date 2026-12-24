import { link, pkt } from './fundamentos/helpers'
import type { Lesson } from './types'

export const conexoesEFirewall: Lesson = {
  id: 'conexoes-e-firewall',
  order: 4,
  title: 'Conexões, portas e firewall',
  subtitle: 'O que você precisa saber antes do Pirania',
  blurb:
    'Veja o que há num pacote, para que servem as portas, como uma conexão começa e como um firewall decide quem passa. É a base para entender o Pirania.',
  available: true,
  steps: [
    {
      id: 'envelope',
      title: 'O que o firewall enxerga num pacote',
      basic: [
        'Tudo o que passa pela rede vai em pacotes. Pense em cada um como um envelope: por fora estão os endereços; por dentro, o conteúdo.',
        'Por fora dá para ler o IP e a porta de quem envia e de quem recebe, o protocolo (TCP ou UDP) e, na rede local, o MAC do aparelho.',
        'Um firewall comum decide só com o que está por fora. Guarde estes campos: as regras do Pirania usam todos eles.',
      ],
      advanced: [
        {
          title: 'IP e MAC são coisas diferentes',
          paragraphs: [
            'O IP é o endereço na rede e pode mudar quando você troca de rede. O MAC identifica a placa de rede do aparelho.',
            'O MAC só aparece na rede local. Um site na internet nunca vê o MAC do seu celular.',
          ],
        },
      ],
      connection: 'envelope',
    },
    {
      id: 'portas',
      title: 'Portas: um endereço, vários serviços',
      basic: [
        'Se o IP é o endereço de um prédio, a porta é o número do apartamento. Um mesmo aparelho atende vários serviços, cada um na sua porta.',
        'Três portas aparecem o tempo todo no Pirania: 80 (site sem criptografia, HTTP), 443 (site com criptografia, HTTPS) e 53 (DNS).',
        'Se nenhum programa atende numa porta, quem bate ali não consegue conexão.',
      ],
      advanced: [
        {
          title: 'De 0 a 65535',
          paragraphs: [
            'As portas de 0 a 1023 são reservadas para serviços conhecidos. As mais altas costumam ser usadas pelo lado do cliente, que sorteia uma para cada conexão (como a 51514 do passo anterior).',
            'O Pirania usa duas portas altas do próprio nó, 59080 e 59053, para responder aos visitantes sem voucher.',
          ],
        },
      ],
      connection: 'portas',
    },
    {
      id: 'conversa',
      title: 'Como uma conexão começa',
      basic: [
        'No TCP, os dois lados se cumprimentam antes de trocar dados: um pede (SYN), o outro aceita (SYN-ACK) e o primeiro confirma (ACK).',
        'Por isso o firewall pode agir logo no começo: se o primeiro pacote for barrado, a conexão nem chega a existir.',
        'O UDP não tem esse cumprimento: ele só envia. É usado pelo DNS, pelo DHCP e por muitos jogos.',
      ],
      advanced: [
        {
          title: 'E o HTTPS?',
          paragraphs: [
            'Depois do cumprimento TCP, o HTTPS ainda combina a criptografia e confere o certificado do site.',
            'É essa conferência que impede um portal cativo de se passar por um site HTTPS: o navegador perceberia e mostraria um alerta.',
          ],
        },
      ],
      connection: 'conversa',
    },
    {
      id: 'respostas',
      title: 'Quem começou a conversa?',
      basic: [
        'O firewall do roteador lembra das conexões abertas. Se foi você quem pediu a página, a resposta pode entrar.',
        'Já um pacote que chega de fora sem ninguém ter pedido é barrado.',
        'Por isso você navega normalmente mesmo com a entrada fechada para estranhos.',
      ],
      advanced: [
        {
          title: 'Firewall com memória (stateful)',
          paragraphs: [
            'No Linux, essa memória se chama conntrack. A regra “ct state established,related accept” aceita as respostas de conexões que já existem.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 130, y: 300, kind: 'phone', label: 'Você', sub: 'pediu a página' },
          { id: 'router', x: 470, y: 300, kind: 'node', label: 'Roteador', sub: 'firewall com memória', emphasis: true },
          { id: 'site', x: 850, y: 170, kind: 'server', label: 'Site' },
          { id: 'stranger', x: 850, y: 440, kind: 'computer', label: 'Estranho', sub: 'ninguém o chamou' },
        ],
        links: [
          link('l1', 'phone', 'router', 'wifi'),
          link('l2', 'router', 'site', 'uplink'),
          link('l3', 'stranger', 'router', 'uplink'),
        ],
        packets: [
          pkt('p1', ['phone', 'router', 'site', 'router', 'phone'], 'data', { label: 'pedido e resposta', hopMs: 1100 }),
          pkt('p2', ['stranger', 'router'], 'roam', { label: 'sem pedido: para aqui', hopMs: 2200 }),
        ],
      },
      legend: [
        { swatch: 'var(--c-data)', label: 'conexão que você abriu: ida e volta' },
        { swatch: 'var(--c-roam)', label: 'tentativa de fora: barrada' },
      ],
    },
    {
      id: 'porteiro',
      title: 'O firewall: um porteiro com uma lista',
      basic: [
        'Firewall é um porteiro com uma lista de regras. Cada regra faz uma pergunta sobre o pacote; a primeira que combina decide.',
        'No simulador, um servidor da comunidade tem um site aberto a todos, mas só deixa a rede local administrar por SSH.',
        'Teste “Administrar por SSH” vindo da internet e depois da rede local: mesma porta, resultados diferentes.',
        'Se nada combinar, vale a regra padrão. O mais seguro é bloquear por padrão e liberar só o necessário.',
      ],
      advanced: [
        {
          title: 'A ordem importa',
          paragraphs: [
            'Se “bloquear tudo” fosse a primeira regra, nenhuma outra seria lida e nem o site abriria. As regras mais específicas vêm antes das gerais.',
          ],
        },
        {
          title: 'ufw, nftables e OpenWrt',
          paragraphs: [
            'O firewall de verdade fica dentro do Linux, e o nftables é a ferramenta que escreve as regras. O ufw, comum no Ubuntu, é um jeito mais simples de criá-las.',
            'O OpenWrt, base do LibreMesh, não usa ufw. O Pirania escreve direto no nftables.',
          ],
        },
      ],
      firewall: {
        mode: 'basico',
        sources: ['da-internet', 'da-rede'],
        packets: ['srv-ssh', 'srv-site', 'srv-banco', 'srv-resposta'],
      },
    },
    {
      id: 'acoes',
      title: 'Aceitar, descartar, recusar ou desviar',
      basic: [
        'Quando uma regra combina, o firewall pode aceitar (accept), descartar em silêncio (drop), recusar avisando (reject) ou desviar para outra porta (redirect).',
        'A diferença aparece na tela: com drop, o aplicativo fica esperando; com reject, o erro surge na hora.',
        'O redirect é o truque do portal cativo: você pede um site, e quem responde é o próprio nó.',
      ],
      advanced: [
        {
          title: 'Quando usar cada um',
          paragraphs: [
            'O drop não dá pistas a quem está sondando a rede. O reject é mais gentil com quem usa a rede, porque ninguém fica esperando à toa.',
            'O Pirania usa os quatro: aceita a rede local, desvia o HTTP, recusa o HTTPS e descarta o resto.',
          ],
        },
      ],
      connection: 'acoes',
    },
    {
      id: 'rumo-ao-pirania',
      title: 'Do porteiro ao Pirania',
      basic: [
        'O Pirania precisa saber quem tem voucher. Para isso, usa o MAC do aparelho: a regra pergunta “este MAC está na lista de autorizados?”.',
        'Ele faz essa pergunta no nó onde a pessoa se conecta, que é quem recebe o pacote direto do aparelho e lê o MAC dele.',
        'Agora você tem todas as peças: portas 80, 443 e 53, regras em ordem, as quatro ações e uma lista de MACs. A próxima lição junta tudo.',
      ],
      advanced: [
        {
          title: 'Listas (sets)',
          paragraphs: [
            'No nftables, uma regra pode consultar uma lista de endereços, chamada set. Liberar mais uma pessoa é pôr o MAC dela na lista, sem escrever outra regra.',
          ],
        },
        {
          title: 'O MAC não é uma identidade perfeita',
          paragraphs: [
            'Um MAC pode ser copiado por quem tem conhecimento técnico. E celulares modernos usam um MAC diferente em cada rede Wi-Fi, embora costumem manter o mesmo dentro da mesma rede.',
            'Se o MAC do aparelho mudar, o nó o trata como um aparelho novo, sem voucher.',
          ],
        },
      ],
      diagram: {
        nodes: [
          { id: 'phone', x: 130, y: 300, kind: 'phone', label: 'Celular', sub: 'MAC 00:11:22:33:44:55' },
          { id: 'node', x: 450, y: 300, kind: 'node', label: 'Nó', sub: 'lê o MAC', emphasis: true },
          { id: 'list', x: 450, y: 110, kind: 'server', label: 'Lista', sub: 'MACs autorizados' },
          { id: 'site', x: 850, y: 300, kind: 'internet', label: 'Internet', sub: 'não vê o MAC' },
        ],
        links: [
          link('l1', 'phone', 'node', 'wifi'),
          link('l2', 'node', 'list', 'relation'),
          link('l3', 'node', 'site', 'uplink'),
        ],
        packets: [pkt('p1', ['phone', 'node', 'list', 'node', 'site'], 'data', { label: 'está na lista?', hopMs: 1100 })],
      },
      legend: [
        { swatch: 'var(--c-wifi)', label: 'o nó recebe o pacote direto do aparelho' },
        { swatch: 'var(--c-rel)', label: 'consulta à lista de MACs' },
      ],
    },
  ],
}
