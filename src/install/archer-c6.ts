// TP-Link Archer C6 v3. Fontes no OpenWrt: commit d22fb7f4fd (instalação e página de recuperação) e, em
// firmware-utils, a lista de aparelhos aceitos de tplink-safeloader.c (3.0 BR; 3.20 US, EU, RU, JP e KR).
// O IP fixo do computador na recuperação vem de relatos no fórum do OpenWrt.
import { tpLinkGuide } from './tplink'

export const archerC6v3 = tpLinkGuide({
  model: 'Archer C6',
  version: 'v3',
  versionHint: '**3.0**, na edição brasileira (BR), ou **3.20**, nas edições de outros países',
  versionCheck: '3.0 (BR) ou 3.20',
  memory: '16 MB de flash e 128 MB de RAM',
  lookalikes:
    'O C6 **v2** e o **v4** são aparelhos diferentes por dentro, e o **Archer C6U** e o **Archer A6** usam outros arquivos. Se a etiqueta mostrar outra variação da v3, peça ajuda antes de seguir.',
  target: 'ramips/mt7621',
  id: 'tplink_archer-c6-v3',
  ports: { lan: 'uma das portas **LAN** (Ethernet)', wan: '**porta da internet (WAN)**' },
  menu: '**Advanced → System Tools → Firmware Upgrade** (Avançado → Ferramentas do sistema → Atualização de firmware)',
  login: 'No primeiro acesso, ele pode pedir que você crie uma senha.',
  recovery: {
    ifRefused:
      'Se ainda assim recusar, pare aqui: o roteador continua funcionando com o firmware de fábrica. Peça ajuda antes de tentar outro caminho.',
    blocks: [
      {
        kind: 'text',
        text: 'Este roteador tem uma **página de recuperação**. Ela aparece quando ele não consegue ligar, ou quando é desligado quatro vezes seguidas antes de terminar de ligar.',
      },
      {
        kind: 'steps',
        items: [
          'Ligue o cabo do computador a uma porta LAN e desligue o Wi-Fi do computador.',
          'Dê ao computador o IP fixo `192.168.0.66`, com máscara `255.255.255.0`.',
          'Abra `http://192.168.0.1`. Se a página de recuperação já aparecer, pule o próximo passo.',
          'Ligue o roteador e desligue logo que as luzes acenderem. Repita até completar **quatro vezes**, ligue de novo e deixe ligado. Espere um minuto e recarregue a página.',
          'Escolha o arquivo **factory** do OpenWrt para este modelo e confirme. Espere uns 5 minutos, sem desligar.',
          'Volte o computador para IP automático e abra `http://192.168.1.1`.',
        ],
      },
      {
        kind: 'warn',
        text: '**Só desligue e ligue assim para abrir a recuperação**, nunca durante uma gravação.',
      },
      {
        kind: 'text',
        text: 'A página não apareceu? Tente mais algumas vezes, mudando o tempo entre ligar e desligar. Há relatos de aparelhos em que ela só abriu por um **cabo serial**, ligado à placa com o roteador aberto. Para isso, procure alguém com experiência.',
      },
    ],
  },
  refusal:
    'Confira de novo se a etiqueta diz 3.0 (BR) ou 3.20. O arquivo também precisa ser de uma versão **atual** do OpenWrt: há relatos de versões antigas recusadas pela edição brasileira.',
  other: { name: 'Archer A6', file: 'archer-a6-v3-squashfs-factory.bin' },
})
