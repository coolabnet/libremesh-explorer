import type { Lesson } from '../types'

export const f10Cabos: Lesson = {
  id: 'fund-cabos',
  order: 10,
  title: 'Cabos e cabeamento',
  subtitle: 'Do sinal elétrico à fibra: como os dados viajam no fio',
  blurb:
    'Conheça os meios físicos: par trançado (o cabo Ethernet), crimpagem, rack com patch panel, fibra monomodo e multimodo e seus conectores.',
  available: true,
  steps: [
    {
      id: 'sinal',
      title: 'Como os dados viram sinal',
      basic: [
        'Os dados são números — mas para viajar, eles viram sinal físico. Há três jeitos: luz (na fibra), eletricidade (no cabo de cobre) e ondas de rádio (no Wi-Fi).',
        'Cada meio tem seu custo, alcance e velocidade.',
        'No diagrama, os mesmos bits passam pelos três meios: a tensão sobe e desce, a luz acende e apaga, a onda fica forte e fraca.',
      ],
      advanced: [
        {
          title: 'Os três meios',
          paragraphs: [
            'Fibra: muita velocidade e alcance, mais cara. Cobre: barato e simples, alcance menor. Rádio: sem fio, prático, sujeito a interferência.',
            'O desenho é simplificado: na prática, cada meio usa códigos mais elaborados para levar vários bits de uma vez.',
          ],
        },
      ],
      connection: 'sinais',
    },
    {
      id: 'par-trancado',
      title: 'Par trançado: o cabo Ethernet',
      basic: [
        'O cabo de rede mais comum é o par trançado, também chamado de cabo Ethernet: 8 fios, agrupados em 4 pares (os pares são “trançados” para reduzir interferência).',
        'Na ponta dele vai o conector RJ45 — o “plug” de rede que você encaixa no computador ou no switch.',
        'No diagrama, o cabo está aberto: veja a capa, os pares e cada fio chegando ao seu contato. Cada lance de cabo pode ter até 100 metros.',
      ],
      advanced: [
        {
          title: 'Categorias',
          paragraphs: [
            'Há categorias (Cat5e, Cat6, Cat6a…): quanto maior, mais velocidade o cabo suporta.',
          ],
        },
        {
          title: 'Com ou sem blindagem',
          paragraphs: [
            'O UTP não tem blindagem e serve para a maioria dos lugares. Os blindados (FTP, STP) têm uma malha ou folha de metal que ajuda perto de motores e cabos de energia, desde que bem aterrada.',
            'Para uso ao ar livre, como numa torre, escolha cabo com capa própria para sol e chuva.',
          ],
        },
      ],
      connection: 'par-trancado',
    },
    {
      id: 'direto-cruzado',
      title: 'Cabo direto e cabo cruzado',
      basic: [
        'Há dois jeitos de montar o cabo: “direto” (as duas pontas iguais) e “cruzado” (alguns fios trocados de posição).',
        'O direto liga aparelhos diferentes (computador → switch). O cruzado liga aparelhos iguais (computador → computador, sem switch).',
        'Hoje, a maioria dos equipamentos detecta sozinha — mas o conceito continua valendo.',
        'No diagrama, siga as cores: no cruzado, os pares laranja e verde trocam de lugar.',
      ],
      advanced: [
        {
          title: 'Por que trocar os pares?',
          paragraphs: [
            'Nas redes de 10 e 100 Mb/s, o computador envia pelos fios 1 e 2 e recebe pelos fios 3 e 6. Entre dois computadores, o envio de um precisa chegar na recepção do outro: é isso que o cruzado faz.',
            'As duas ordens de cores têm nome: T568B (ponta 1 do diagrama) e T568A. Cabo direto usa a mesma nas duas pontas; cruzado usa uma em cada.',
          ],
        },
        {
          title: 'Auto-MDIX',
          paragraphs: [
            'A maioria dos switches modernos tem auto-MDIX: eles ajustam sozinhos, então o cabo cruzado quase não é mais necessário.',
          ],
        },
      ],
      connection: 'cabos',
      legend: [{ swatch: 'var(--c-data)', label: 'sinal enviado pelos fios 1 e 2' }],
    },
    {
      id: 'crimpagem',
      title: 'Crimpagem: montar a ponta do cabo',
      basic: [
        'Montar um cabo de rede se chama “crimpar”: usar o alicate de crimpagem para prender o conector RJ45 na ponta do cabo.',
        'No diagrama, as quatro etapas: decapar, ordenar os fios, encaixar e apertar.',
        'Antes de apertar, confira as cores olhando pelo plástico transparente: depois de crimpado, o conector não pode ser reaproveitado.',
      ],
      advanced: [
        {
          title: 'Para o cabo ficar bom',
          paragraphs: [
            'Destrance só o necessário: quanto mais fio solto, mais interferência. A capa deve entrar no conector, para que o puxão não force os fios.',
            'Teste as duas pontas com um testador de cabos, que acende uma luz para cada fio.',
          ],
        },
      ],
      connection: 'crimpagem',
    },
    {
      id: 'rack',
      title: 'Patch panel e rack',
      basic: [
        'Em lugares com muitos cabos, usa-se o patch panel (onde os cabos chegam) e o rack (o armário que organiza tudo).',
        'No diagrama, siga o sinal: do computador à tomada, da tomada ao patch panel e dali ao switch.',
        'O cabo da parede fica fixo. Para mudar uma ligação, basta trocar o cabo curto entre o patch panel e o switch.',
      ],
      advanced: [
        {
          title: 'Cabeamento estruturado',
          paragraphs: [
            'O cabeamento estruturado organiza tudo: tomadas, patch panel, rack e etiquetas — para qualquer cabo ser achado e trocado facilmente.',
          ],
        },
      ],
      connection: 'rack',
      legend: [{ swatch: 'var(--c-data)', label: 'sinal a caminho do switch' }],
    },
    {
      id: 'fibra',
      title: 'Fibra óptica por dentro',
      basic: [
        'A fibra óptica transmite dados por luz, dentro de um fio de vidro ou plástico.',
        'Ela alcança distâncias muito maiores e velocidades muito maiores que o cobre — é o que liga cidades, países e o fundo do mar.',
        'No diagrama, o cabo está aberto em camadas. A luz anda só no núcleo; as outras partes a mantêm ali e protegem o vidro. As peças foram ampliadas: na realidade, o núcleo é mais fino que um fio de cabelo.',
      ],
      advanced: [
        {
          title: 'Por que a luz não escapa',
          paragraphs: [
            'O vidro da casca é um pouco diferente do vidro do núcleo. Quando a luz chega à divisa de raspão, volta para dentro: é a reflexão interna total. Se o cabo dobra demais, parte da luz escapa e o sinal enfraquece.',
          ],
        },
        {
          title: 'Onde se usa',
          paragraphs: [
            'Dentro de data centers, entre bairros (FTTH: fibra até a casa) e nos cabos submarinos.',
          ],
        },
      ],
      connection: 'fibra-por-dentro',
      legend: [{ swatch: '#fde047', label: 'pulsos de luz' }],
    },
    {
      id: 'modos',
      title: 'Fibra monomodo e multimodo',
      basic: [
        'A diferença está na largura do núcleo. No multimodo ele é mais largo, e a luz segue por vários caminhos ao mesmo tempo. No monomodo é tão fino que só cabe um caminho.',
        'Caminhos diferentes têm comprimentos diferentes. Por isso, no multimodo o pulso chega espalhado e, em distâncias longas, um se mistura com o outro.',
        'Use monomodo para distâncias longas, como entre bairros ou até a casa das pessoas. O multimodo serve para trechos curtos, dentro de um prédio ou data center.',
      ],
      advanced: [
        {
          title: 'Como reconhecer',
          paragraphs: [
            'A cor da capa costuma indicar o tipo: amarela para monomodo; laranja ou azul-água para multimodo. Confira também o que está impresso no cabo: OS1 e OS2 são monomodo; OM1 a OM5, multimodo.',
          ],
        },
        {
          title: 'Os dois não se misturam',
          paragraphs: [
            'A casca tem 125 µm nos dois tipos, mas o núcleo não: cerca de 9 µm no monomodo e 50 ou 62,5 µm no multimodo. Cabo e módulo óptico precisam ser do mesmo tipo nas duas pontas.',
          ],
        },
      ],
      connection: 'fibra-modos',
      legend: [
        { swatch: '#fde047', label: 'luz dentro do núcleo' },
        { swatch: 'var(--c-data)', label: 'forma do pulso ao entrar e ao sair' },
      ],
    },
    {
      id: 'conectores-fibra',
      title: 'Conectores de fibra',
      basic: [
        'A fibra também tem conectores. Os mais comuns são o SC, quadrado, e o LC, pequeno e com trava. O ST, redondo, aparece em instalações antigas.',
        'A cor mostra o acabamento da ponta no monomodo: azul é reta (UPC) e verde é inclinada (APC). Azul se liga com azul, e verde com verde.',
        'Nunca olhe para a ponta de uma fibra ligada: a luz é invisível e pode ferir os olhos.',
      ],
      advanced: [
        {
          title: 'Por que inclinar a ponta?',
          paragraphs: [
            'Em toda emenda, um pouco da luz reflete e volta. Na ponta APC, cortada a cerca de 8 graus, esse reflexo sai do núcleo em vez de voltar ao transmissor. Por isso ela é comum na fibra até a casa.',
            'Encaixar APC em UPC deixa uma fresta entre as pontas: o sinal enfraquece e elas podem se danificar.',
          ],
        },
        {
          title: 'Limpeza e emenda',
          paragraphs: [
            'Poeira na ponta é uma causa comum de defeito: limpe antes de encaixar e use a tampinha quando estiver solta. Para unir cabos sem conector, faz-se a fusão, que solda os vidros.',
          ],
        },
      ],
      connection: 'fibra-conectores',
      legend: [
        { swatch: '#fde047', label: 'luz que segue' },
        { swatch: '#ef4444', label: 'reflexo que volta' },
      ],
    },
  ],
}
