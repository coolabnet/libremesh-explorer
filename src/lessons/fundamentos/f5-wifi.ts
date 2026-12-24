import type { Lesson } from '../types'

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
        'No diagrama, cada anel é uma onda saindo da antena. Ela se espalha para todos os lados e enfraquece no caminho: veja as barrinhas de sinal de cada aparelho.',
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
      radio: 'propagacao',
      legend: [{ swatch: 'var(--c-wifi)', label: 'dados por ondas de rádio' }],
    },
    {
      id: 'caminho-do-sinal',
      title: 'O caminho completo do sinal',
      basic: [
        'Toda telecomunicação — rádio, TV, celular, Wi-Fi — segue o mesmo caminho: um transmissor, um canal e um receptor.',
        'No transmissor, o codificador transforma a mensagem em bits, o modulador grava esses bits numa onda e o amplificador dá força para a antena lançá-la no ar.',
        'O canal é o meio por onde a onda passa. Nele, ela enfraquece e se mistura com ruído.',
        'O receptor desfaz tudo na ordem inversa: reforça a onda, o demodulador recupera os bits e o decodificador devolve a mensagem.',
      ],
      advanced: [
        {
          title: 'Como o receptor corrige erros',
          paragraphs: [
            'O codificador também acrescenta bits extras, calculados a partir da mensagem. Com eles, o decodificador descobre e corrige bits que o ruído trocou.',
            'Se houver erros demais, o pacote é descartado e o aparelho transmite de novo.',
          ],
        },
        {
          title: 'A modulação do Wi-Fi',
          paragraphs: [
            'O diagrama usa a forma mais simples: onda alta é 1, onda baixa é 0. O Wi-Fi moderno varia a altura e a fase da onda ao mesmo tempo (QAM), e divide o canal em muitas ondas paralelas (OFDM).',
            'Com sinal bom, cada onda carrega mais bits. Com sinal ruim, o rádio troca para uma modulação mais simples e resistente: por isso a internet fica lenta longe do roteador.',
          ],
        },
        {
          title: 'Transmissor e receptor no mesmo aparelho',
          paragraphs: [
            'O celular e o ponto de acesso têm as duas partes, porque ambos enviam e recebem. Esse conjunto se chama transceptor.',
          ],
        },
      ],
      radio: 'caminho-do-sinal',
      legend: [{ swatch: 'var(--c-wifi)', label: 'a onda que carrega os bits' }, { swatch: '#dc2626', label: 'ruído que atrapalha' }],
    },
    {
      id: 'ponto-de-acesso',
      title: 'O ponto de acesso (AP)',
      basic: [
        'O ponto de acesso (AP) é o aparelho que cria a rede sem fio: ele “anuncia” o nome da rede (o SSID) e os aparelhos se conectam a ele.',
        'Em casa, o AP geralmente está dentro do roteador — é ele que faz o seu celular “achar” o Wi-Fi.',
        'O ar é compartilhado: no mesmo canal, um aparelho transmite de cada vez. No diagrama, acompanhe de quem saem as ondas.',
      ],
      advanced: [
        {
          title: 'AP dentro do roteador',
          paragraphs: [
            'Um “roteador de casa” costuma ser várias coisas num aparelho só: modem + roteador + switch + ponto de acesso.',
          ],
        },
      ],
      radio: 'ponto-de-acesso',
      legend: [{ swatch: 'var(--c-wifi)', label: 'o AP transmite' }, { swatch: 'var(--c-data)', label: 'um aparelho transmite' }],
    },
    {
      id: 'frequencias',
      title: 'Canais e frequências (2,4 e 5 GHz)',
      basic: [
        'O Wi-Fi usa duas faixas de frequência: 2,4 GHz e 5 GHz.',
        'O 2,4 GHz alcança mais longe e atravessa melhor as paredes, mas é mais lento e mais “cheio” (muita coisa usa).',
        'O 5 GHz é mais rápido, porém alcança menos. No diagrama, compare o tamanho das ondas e a força com que cada uma passa pela parede.',
      ],
      advanced: [
        {
          title: 'Canais',
          paragraphs: [
            'Dentro de cada faixa há “canais” (faixas menores). Redes vizinhas em canais diferentes interferem menos umas nas outras.',
          ],
        },
      ],
      radio: 'faixas',
      legend: [{ swatch: 'var(--c-wifi)', label: 'onda de 2,4 GHz' }, { swatch: 'var(--c-l3)', label: 'onda de 5 GHz' }],
    },
    {
      id: 'seguranca',
      title: 'A senha (WPA)',
      basic: [
        'Sem proteção, qualquer um por perto poderia entrar na sua rede ou bisbilhotar os dados que passam pelo ar.',
        'Por isso o Wi-Fi usa criptografia com senha: os padrões WPA2 e WPA3 embaralham os dados, e só quem tem a senha consegue entrar.',
        'No diagrama, a onda do celular chega também a um curioso. Sem a senha, ele só recebe dados embaralhados.',
      ],
      advanced: [
        {
          title: 'WPA2 e WPA3',
          paragraphs: [
            'O WPA3 é o mais novo e mais seguro. Sempre que possível, prefira redes com senha (e evite redes abertas em locais públicos).',
          ],
        },
      ],
      radio: 'senha',
      legend: [{ swatch: 'var(--c-wifi)', label: 'dados criptografados (WPA) pelo ar' }],
    },
  ],
}
