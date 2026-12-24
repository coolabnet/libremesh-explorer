// Xiaomi AX3000T (RD03 e RD23), a partir do OpenWrt já instalado. Fontes no OpenWrt: commit 7dbcc1215a
// (aparelho e partições), mt7981b-xiaomi-mi-router-ax3000t*.dts (os dois layouts) e issue #18703 (mesh lenta).
// O MIWIFIRepairTool vem de relatos no fórum do OpenWrt. Falta descrever a saída do firmware de fábrica.
import { accessStage, askForHelp, checksumBlocks, libremeshStage } from './common'
import type { Guide, SimulatorFiles } from './types'

const selector = (id: string) =>
  `https://firmware-selector.libremesh.org/?target=${encodeURIComponent('mediatek/filogic')}&id=${id}`
const slug = 'xiaomi_mi-router-ax3000t'

const files: SimulatorFiles = {
  factory: `${slug}-initramfs-factory.ubi`,
  sysupgrade: `${slug}-squashfs-sysupgrade.bin`,
  other: { name: 'Xiaomi WR30U', file: 'xiaomi_mi-router-wr30u-stock-squashfs-sysupgrade.bin' },
}

export const ax3000t: Guide = {
  stages: [
    {
      id: 'serve',
      title: 'Meu roteador serve?',
      goal: 'Ter certeza de que o aparelho é o desta ficha e já está com OpenWrt.',
      blocks: [
        {
          kind: 'warn',
          text: '**Esta ficha começa com o OpenWrt já instalado.** Sair do firmware da Xiaomi exige liberar o acesso antes, e o jeito muda conforme a versão de fábrica. Ainda vamos descrever essa parte. Se o seu ainda está com o firmware da Xiaomi, não o atualize.',
        },
        {
          kind: 'steps',
          items: [
            'Leia o modelo na **etiqueta** embaixo do roteador.',
            'Ligue o computador a uma porta LAN, com um cabo, e abra `http://192.168.1.1` ou o endereço que você deu a ele.',
            'Entre na página do OpenWrt, a **LuCI**, e veja a linha **Model** em **Status → Overview**.',
          ],
        },
        {
          kind: 'facts',
          rows: [
            ['Etiqueta', '**RD03** (chinesa) ou **RD23** (internacional): por dentro, são iguais'],
            ['Model', '**Xiaomi Mi Router AX3000T**, com ou sem “(OpenWrt U-Boot layout)” no fim'],
            ['Memória', '128 MB de flash e 256 MB de RAM'],
          ],
        },
        {
          kind: 'text',
          text: 'Anote se aparece **“(OpenWrt U-Boot layout)”**. Isso mostra como o OpenWrt foi instalado e decide qual arquivo baixar.',
        },
        {
          kind: 'warn',
          text: 'O **RD03v2** usa outro processador e não serve para esta ficha.',
        },
        {
          kind: 'text',
          text: 'Há um [problema aberto no OpenWrt](https://github.com/openwrt/openwrt/issues/18703) que, em alguns casos, deixa a rede mesh muito lenta neste aparelho. Teste com dois roteadores antes de montar uma rede inteira com ele.',
        },
      ],
      checks: [
        { id: 'modelo', text: 'A etiqueta diz **RD03** ou **RD23**, e não RD03v2.' },
        { id: 'luci', text: 'A LuCI mostra **Xiaomi Mi Router AX3000T**, e anotei se diz “(OpenWrt U-Boot layout)”.' },
        { id: 'permissao', text: 'O roteador é meu, ou tenho autorização de quem é responsável por ele.' },
        { id: 'risco', text: 'Entendi que a troca pode dar errado, e ninguém depende deste roteador agora.' },
      ],
    },
    {
      id: 'preparar',
      title: 'Preparar',
      goal: 'Guardar o que não dá para baixar de novo.',
      blocks: [
        {
          kind: 'text',
          text: 'Tenha à mão um **computador com cabo de rede** e a **fonte original**, numa tomada firme. Não faça a troca pelo Wi-Fi.',
        },
        {
          kind: 'text',
          text: 'Algumas partes da memória são **só deste aparelho**, como os ajustes do rádio e os endereços de rede. Salve uma cópia:',
        },
        {
          kind: 'steps',
          items: [
            'Na LuCI, abra **System → Backup / Flash Firmware**.',
            'Em **Backup**, baixe também o arquivo com as suas configurações, se quiser voltar a elas.',
            'Em **Save mtdblock contents**, escolha **Factory** e baixe. Repita com **Bdata**.',
            'Guarde os arquivos fora do roteador e não os publique: eles identificam o seu aparelho.',
          ],
        },
        {
          kind: 'text',
          text: 'Durante a instalação, o computador fica **sem internet**. Deixe esta página aberta ou use o botão **Imprimir**.',
        },
      ],
      checks: [
        { id: 'material', text: 'Tenho computador, cabo de rede e a fonte original.' },
        { id: 'copia', text: 'Salvei as partições **Factory** e **Bdata** no computador.' },
        { id: 'offline', text: 'Esta página vai ficar aberta, ou já imprimi o passo a passo.' },
      ],
    },
    {
      id: 'baixar',
      title: 'Baixar o arquivo certo',
      goal: 'Ter o LibreMesh no computador, enquanto ainda há internet.',
      blocks: [
        {
          kind: 'text',
          text: 'Como o roteador já tem OpenWrt, basta um arquivo: o **sysupgrade** do LibreMesh. Escolha pelo que você anotou na etapa 1:',
        },
        {
          kind: 'facts',
          rows: [
            ['Sem “U-Boot layout”', `[Mi Router AX3000T](${selector(slug)}), arquivo que termina em \`sysupgrade.bin\``],
            ['Com “U-Boot layout”', `[Mi Router AX3000T (OpenWrt U-Boot layout)](${selector(`${slug}-ubootmod`)}), arquivo que termina em \`sysupgrade.itb\``],
          ],
        },
        {
          kind: 'steps',
          items: [
            'Abra o link da sua linha e confira o modelo mostrado.',
            'Abra **Personalizar pacotes instalados** e aperte **Solicitar compilação**. O arquivo é montado na hora e pode levar alguns minutos.',
            'Quando terminar, baixe a imagem **SYSUPGRADE**.',
          ],
        },
        {
          kind: 'warn',
          text: 'Não baixe os arquivos **preloader**, **bl31-uboot** nem **initramfs**. Eles não são usados aqui, e gravar os dois primeiros por engano pode inutilizar o roteador.',
        },
        ...checksumBlocks,
      ],
      checks: [
        { id: 'sysupgrade', text: 'Baixei o arquivo **sysupgrade** do LibreMesh para o meu tipo de instalação.' },
        { id: 'nome', text: `O nome contém \`${slug}\`, e só tem \`ubootmod\` se a LuCI mostrar “(OpenWrt U-Boot layout)”.` },
        { id: 'soma', text: 'Conferi o sha256sum do arquivo.' },
      ],
    },
    libremeshStage(files, 'AX3000T, no mesmo tipo de instalação'),
    accessStage('**porta WAN**'),
  ],
  troubles: [
    {
      id: 'recusou',
      symptom: 'O OpenWrt recusou o arquivo',
      blocks: [
        {
          kind: 'list',
          items: [
            'O arquivo é o **sysupgrade**, e não o initramfs?',
            'Ele combina com a linha **Model** da LuCI? Com “(OpenWrt U-Boot layout)”, é o que tem `ubootmod` no nome. Sem isso, é o outro.',
            'O sha256sum confere? Se não, baixe de novo.',
          ],
        },
        {
          kind: 'warn',
          text: '**Não use a opção de forçar.** Os dois tipos de instalação dividem a memória de jeitos diferentes, e o arquivo trocado pode impedir o roteador de ligar.',
        },
      ],
    },
    {
      id: 'sem-pagina',
      symptom: 'Gravei, e a página do roteador não abre',
      blocks: [
        {
          kind: 'steps',
          items: [
            'Espere 5 minutos inteiros antes de qualquer coisa.',
            'Veja se o cabo está numa porta LAN e se o Wi-Fi do computador está desligado.',
            'Tire e recoloque o cabo. O computador deve estar com IP **automático** (DHCP).',
            'Tente `http://thisnode.info` e `http://10.13.0.1`. Se não abrir, tente `http://192.168.1.1`, o endereço do OpenWrt.',
          ],
        },
        {
          kind: 'text',
          text: 'Digite `http://` antes do endereço: alguns navegadores tentam `https` sozinhos e não encontram a página.',
        },
      ],
    },
    {
      id: 'configuracao',
      symptom: 'Ele liga, mas não consigo entrar de jeito nenhum',
      blocks: [
        {
          kind: 'text',
          text: 'O OpenWrt e o LibreMesh têm um **modo de segurança** (failsafe), que liga o roteador sem usar as configurações salvas.',
        },
        {
          kind: 'steps',
          items: [
            'Ligue o cabo numa porta LAN e dê ao computador o IP fixo `192.168.1.2`, com máscara `255.255.255.0`.',
            'Desligue o roteador e ligue de novo. Quando a luz começar a piscar, aperte **Reset** várias vezes, até ela piscar mais rápido.',
            'No terminal do computador, entre no roteador e apague as configurações:',
          ],
        },
        {
          kind: 'code',
          label: 'Apagar as configurações no modo de segurança',
          lines: ['ssh root@192.168.1.1', 'firstboot -y && reboot'],
        },
        {
          kind: 'text',
          text: 'Depois, volte o computador para IP automático e refaça a etapa “Primeiro acesso”.',
        },
      ],
    },
    {
      id: 'nao-liga',
      symptom: 'O roteador não liga mais direito',
      blocks: [
        {
          kind: 'text',
          text: 'Se a LuCI **não** mostrava “(OpenWrt U-Boot layout)”, o carregador da Xiaomi continua no aparelho. Há relatos de que o programa **MIWIFIRepairTool**, da Xiaomi, para Windows, devolve o firmware de fábrica pela rede. Em algumas versões isso não funcionou, e foi preciso abrir o aparelho.',
        },
        {
          kind: 'text',
          text: 'Se mostrava, o carregador foi trocado pelo do OpenWrt, e a recuperação é outra. Nos dois casos, peça ajuda antes de tentar, e diga qual era a linha **Model**.',
        },
      ],
    },
    askForHelp,
  ],
}
