// Passo a passo do TP-Link TL-WDR3500 v1.
// Fontes: commit fbbb4eb do OpenWrt (instalação e TFTP), libremesh.org/getting-started e a wiki da Coolab.
import type { Guide } from './types'

const OPENWRT = 'https://firmware-selector.openwrt.org/?target=ath79%2Fgeneric&id=tplink_tl-wdr3500-v1'
const LIBREMESH = 'https://firmware-selector.libremesh.org/?target=ath79%2Fgeneric&id=tplink_tl-wdr3500-v1'

export const wdr3500: Guide = {
  stages: [
    {
      id: 'serve',
      title: 'Meu roteador serve?',
      goal: 'Ter certeza de que o aparelho é o desta ficha.',
      blocks: [
        {
          kind: 'text',
          text: 'Desligue o roteador e leia a **etiqueta** embaixo dele. Procure o modelo e a versão, escrita como “Ver: 1.0” ou “V1”.',
        },
        {
          kind: 'facts',
          rows: [
            ['Modelo', 'TL-WDR3500 (a etiqueta pode dizer “N600”)'],
            ['Versão', 'v1, em qualquer variação: 1.0, 1.1…'],
            ['Memória', '8 MB de flash e 128 MB de RAM'],
          ],
        },
        {
          kind: 'warn',
          text: '**O nome precisa ser exatamente este.** Os modelos WDR3600 e WDR4300 são parecidos, mas usam outros arquivos. O arquivo de outro modelo pode inutilizar o roteador.',
        },
        {
          kind: 'text',
          text: 'Trocar o firmware apaga as configurações, pode anular a garantia e tem um risco pequeno de deixar o aparelho sem ligar. Comece por um roteador que não faça falta.',
        },
      ],
      checks: [
        { id: 'modelo', text: 'A etiqueta diz **TL-WDR3500**, versão 1.' },
        { id: 'permissao', text: 'O roteador é meu, ou tenho autorização de quem é responsável por ele.' },
        { id: 'risco', text: 'Entendi o risco, e ninguém depende deste roteador agora.' },
      ],
    },
    {
      id: 'preparar',
      title: 'Preparar',
      goal: 'Deixar tudo à mão antes de mexer no roteador.',
      blocks: [
        {
          kind: 'list',
          items: [
            'um **computador com entrada para cabo de rede** (ou um adaptador USB); não faça a troca pelo celular nem pelo Wi-Fi',
            'um **cabo de rede** em bom estado',
            'a **fonte original** do roteador, numa tomada firme; se a energia cai muito onde você está, use um nobreak',
            'cerca de uma hora sem pressa',
          ],
        },
        {
          kind: 'text',
          text: 'Se quiser guardar algo da configuração atual, como o usuário e a senha do provedor, anote agora.',
        },
        {
          kind: 'text',
          text: 'Durante a instalação, o computador fica **sem internet**. Deixe esta página aberta, que ela continua funcionando, ou use o botão **Imprimir** para levar tudo em papel ou PDF.',
        },
      ],
      checks: [
        { id: 'material', text: 'Tenho computador, cabo de rede e a fonte original.' },
        { id: 'offline', text: 'Esta página vai ficar aberta, ou já imprimi o passo a passo.' },
      ],
    },
    {
      id: 'baixar',
      title: 'Baixar os arquivos certos',
      goal: 'Ter dois arquivos no computador, enquanto ainda há internet.',
      blocks: [
        {
          kind: 'text',
          text: 'A troca é feita em duas partes, como o projeto LibreMesh recomenda: primeiro entra o **OpenWrt**, a base; depois, o **LibreMesh**. Cada parte usa um tipo de arquivo.',
        },
        {
          kind: 'facts',
          rows: [
            ['factory', 'Para sair do firmware **de fábrica**. Usado uma vez só.'],
            ['sysupgrade', 'Para trocar o firmware de um roteador que **já tem OpenWrt**.'],
          ],
        },
        {
          kind: 'steps',
          items: [
            `Abra o [seletor do OpenWrt](${OPENWRT}). Confira se o modelo é **TP-Link TL-WDR3500 v1** e baixe a imagem **FACTORY**.`,
            `Abra o [seletor do LibreMesh](${LIBREMESH}). Confira o modelo de novo, abra **Personalizar pacotes instalados** e aperte **Solicitar compilação**. O arquivo é montado na hora e pode levar alguns minutos.`,
            'Quando terminar, baixe a imagem **SYSUPGRADE**.',
          ],
        },
        {
          kind: 'warn',
          text: 'Se aparecer “Os pacotes selecionados excedem o armazenamento do dispositivo”, mude o campo **Flavor** para **mini** e solicite de novo. A versão mini **não traz a LimeApp**: o roteador é configurado pelo terminal.',
        },
        {
          kind: 'text',
          text: 'Os nomes devem conter estes trechos:',
        },
        {
          kind: 'code',
          label: 'Trechos do nome dos arquivos',
          lines: [
            'tplink_tl-wdr3500-v1-squashfs-factory.bin',
            'tplink_tl-wdr3500-v1-squashfs-sysupgrade.bin',
          ],
        },
        {
          kind: 'text',
          text: 'Para saber se o download chegou inteiro, compare o **sha256sum** mostrado no seletor com o do seu arquivo. No terminal do computador, troque o nome pelo do arquivo que você baixou:',
        },
        {
          kind: 'code',
          label: 'Conferir o arquivo: Linux, macOS e Windows',
          lines: [
            'sha256sum arquivo.bin          # Linux',
            'shasum -a 256 arquivo.bin      # macOS',
            'certutil -hashfile arquivo.bin SHA256   # Windows',
          ],
        },
      ],
      checks: [
        { id: 'factory', text: 'Baixei o arquivo do **OpenWrt** que termina em `factory.bin`.' },
        { id: 'sysupgrade', text: 'Baixei o arquivo do **LibreMesh** que termina em `sysupgrade.bin`.' },
        { id: 'nome', text: 'Os dois nomes contêm `tl-wdr3500-v1`.' },
        { id: 'soma', text: 'Conferi o sha256sum dos dois arquivos.' },
      ],
    },
    {
      id: 'openwrt',
      title: 'Instalar o OpenWrt',
      goal: 'Trocar o firmware de fábrica pelo OpenWrt.',
      blocks: [
        { kind: 'simulator', scene: 'fabrica' },
        { kind: 'text', text: 'No roteador de verdade:' },
        {
          kind: 'steps',
          items: [
            'Faça uma cópia do arquivo **factory** com um nome curto, como `openwrt.bin`. Alguns aparelhos recusam nomes longos.',
            'Ligue o cabo do computador a uma das portas **LAN** (amarelas), não à porta azul. Desligue o Wi-Fi do computador.',
            'No navegador, abra `http://192.168.0.1`. Se não abrir, tente `http://192.168.1.1` ou o endereço da etiqueta. O usuário e a senha de fábrica também estão nela.',
            'Entre em **System Tools → Firmware Upgrade** (Ferramentas do sistema → Atualização de firmware).',
            'Escolha a cópia do arquivo **factory** e confirme em **Upgrade**.',
            'Espere uns 5 minutos, até as luzes pararem de mudar.',
          ],
        },
        {
          kind: 'warn',
          text: '**Não desligue o roteador nem tire o cabo durante a gravação**, mesmo que pareça travado. É normal a página parar de responder: o endereço do roteador muda.',
        },
        {
          kind: 'text',
          text: 'Se a página recusar o arquivo, pare e veja “Deu errado?”. Não tente com o arquivo de outro modelo.',
        },
      ],
      checks: [
        { id: 'enviado', text: 'Enviei o arquivo **factory** do OpenWrt e esperei a gravação terminar.' },
      ],
    },
    {
      id: 'conferir',
      title: 'Conferir o OpenWrt',
      goal: 'Ver que o roteador liga bem antes de seguir.',
      blocks: [
        {
          kind: 'steps',
          items: [
            'Tire o cabo de rede do computador, conte até 5 e ligue de novo, para ele receber o novo endereço.',
            'Abra `http://192.168.1.1`. Deve aparecer a página do OpenWrt, chamada **LuCI**.',
            'Entre com o usuário `root` e a senha em branco.',
          ],
        },
        {
          kind: 'text',
          text: '**Não aparecer nenhum Wi-Fi é normal**: o OpenWrt vem com ele desligado. Continue pelo cabo.',
        },
        {
          kind: 'text',
          text: 'Se você só queria o OpenWrt, pode parar aqui: crie uma senha em **System → Administration**. Para a rede mesh, siga adiante.',
        },
      ],
      checks: [
        { id: 'luci', text: 'A página do OpenWrt abriu em `192.168.1.1`.' },
        { id: 'modelo-luci', text: 'Em **Status → Overview**, o modelo mostrado é TP-Link TL-WDR3500 v1.' },
      ],
    },
    {
      id: 'libremesh',
      title: 'Instalar o LibreMesh',
      goal: 'Passar do OpenWrt para o LibreMesh.',
      blocks: [
        { kind: 'simulator', scene: 'openwrt' },
        { kind: 'text', text: 'No roteador de verdade:' },
        {
          kind: 'steps',
          items: [
            'Na LuCI, abra **System → Backup / Flash Firmware**.',
            'Em **Flash new firmware image**, escolha o arquivo **sysupgrade** do LibreMesh.',
            'O roteador mostra o tamanho e o SHA256 do arquivo. Confira com o do seletor.',
            '**Desmarque** a opção de manter as configurações (**Keep settings**).',
            'Confirme e espere uns 5 minutos, sem desligar.',
          ],
        },
        {
          kind: 'warn',
          text: 'Se o OpenWrt disser que a imagem **não é compatível**, não use a opção de forçar. Confira se o arquivo é mesmo o do WDR3500 v1.',
        },
      ],
      checks: [
        { id: 'sem-config', text: 'Desmarquei a opção de manter as configurações.' },
        { id: 'enviado', text: 'Enviei o arquivo **sysupgrade** do LibreMesh e esperei a gravação terminar.' },
      ],
    },
    {
      id: 'acesso',
      title: 'Primeiro acesso',
      goal: 'Entrar no LibreMesh e proteger o roteador.',
      blocks: [
        {
          kind: 'steps',
          items: [
            'Tire e recoloque o cabo de rede do computador.',
            'Abra `http://thisnode.info`. Se não abrir, tente `http://10.13.0.1`.',
            'Crie uma senha de administração: sem ela, qualquer pessoa na rede pode mudar o roteador. No terminal do computador:',
          ],
        },
        {
          kind: 'code',
          label: 'Criar a senha de administração',
          lines: ['ssh root@10.13.0.1', 'passwd'],
        },
        {
          kind: 'text',
          text: 'Ao digitar a senha, nada aparece na tela: é assim mesmo. Na versão mini, que não traz a LimeApp, este acesso por `ssh` é o caminho para tudo.',
        },
        {
          kind: 'text',
          text: 'Para levar internet à rede, ligue um cabo do modem à **porta azul (WAN)**. Para formar a mesh, repita a instalação em outro roteador e ligue os dois por perto: eles se encontram sozinhos.',
        },
        {
          kind: 'text',
          text: 'Entenda o que acontece por trás na lição [Autoconfiguração](#/licao/autoconfiguracao).',
        },
      ],
      checks: [
        { id: 'abriu', text: 'Consegui entrar no LibreMesh.' },
        { id: 'senha', text: 'Criei a senha de administração e guardei em lugar seguro.' },
      ],
    },
  ],
  troubles: [
    {
      id: 'recusou',
      symptom: 'A página da TP-Link recusou o arquivo',
      blocks: [
        {
          kind: 'list',
          items: [
            'O arquivo é o **factory**? O sysupgrade não serve nesta etapa.',
            'O nome está curto e sem acentos, como `openwrt.bin`?',
            'O sha256sum confere? Se não, baixe de novo.',
          ],
        },
        {
          kind: 'text',
          text: 'Se ainda assim recusar, use a gravação por TFTP, descrita em “O roteador não liga mais direito”: ela não passa pela página da TP-Link.',
        },
        {
          kind: 'text',
          text: 'A [wiki da Coolab](https://coolabnet.github.io/wiki/como-criar-uma-rede-mesh/) conta que alguns WDR3500 só aceitaram a troca depois de voltar a um firmware de fábrica mais antigo. Os links de lá são antigos: peça ajuda antes de usar.',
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
            'Tente o endereço do firmware que você acabou de gravar.',
          ],
        },
        {
          kind: 'facts',
          rows: [
            ['De fábrica', '`192.168.0.1`'],
            ['OpenWrt', '`192.168.1.1`'],
            ['LibreMesh', '`thisnode.info` ou `10.13.0.1`'],
          ],
        },
        {
          kind: 'text',
          text: 'Digite `http://` antes do endereço: alguns navegadores tentam `https` sozinhos e não encontram a página.',
        },
        {
          kind: 'text',
          text: 'No LibreMesh **mini**, é esperado que não haja página: entre com `ssh root@10.13.0.1`.',
        },
      ],
    },
    {
      id: 'nao-liga',
      symptom: 'O roteador não liga mais direito',
      blocks: [
        {
          kind: 'text',
          text: 'O WDR3500 tem um modo de recuperação: ao ligar com o botão Reset apertado, ele busca um arquivo no computador por **TFTP**, um jeito simples de transferir arquivos pela rede.',
        },
        {
          kind: 'steps',
          items: [
            'No computador, instale um servidor TFTP: `tftpd-hpa` ou `atftpd` no Linux, Tftpd64 no Windows. Se o firewall do computador perguntar, permita o acesso.',
            'Faça uma cópia do arquivo **factory** do OpenWrt com o nome `wdr3500v1_tp_recovery.bin` e coloque-a na pasta do servidor.',
            'Dê ao computador o IP fixo `192.168.0.66`, com máscara `255.255.255.0`.',
            'Com o roteador **desligado**, ligue o cabo numa porta LAN.',
            'Aperte e segure **Reset**, ligue o roteador e continue segurando por uns 15 segundos.',
            'Solte. O arquivo deve ser transferido logo depois. Espere alguns minutos, sem desligar.',
            'Volte o computador para IP automático e abra `http://192.168.1.1`.',
          ],
        },
        {
          kind: 'text',
          text: 'Não funcionou na primeira? É comum errar o tempo do botão. Tente mais algumas vezes, olhando no servidor TFTP se o roteador pediu o arquivo.',
        },
      ],
    },
    {
      id: 'voltar',
      symptom: 'Quero voltar ao firmware de fábrica',
      blocks: [
        {
          kind: 'text',
          text: 'É possível, usando o firmware original do **mesmo modelo, versão e região**, baixado da página de suporte da TP-Link.',
        },
        {
          kind: 'warn',
          text: 'Se o nome do arquivo da TP-Link tiver a palavra **boot**, não o grave direto: ele traz uma parte a mais, que precisa ser retirada antes. Gravado inteiro, pode inutilizar o roteador.',
        },
        {
          kind: 'text',
          text: 'A wiki da Coolab mostra essa retirada num [Archer C5](https://coolabnet.github.io/wiki/archer-c5-openwrt-e-firmware-de-fabrica/). Serve para entender o processo, mas **os arquivos de lá não são para o WDR3500**. Na dúvida, peça ajuda.',
        },
      ],
    },
    {
      id: 'ajuda',
      symptom: 'Nada disso resolveu',
      blocks: [
        {
          kind: 'text',
          text: 'Pare e não grave mais nada. Anote o modelo, a versão, os nomes dos arquivos e o que as luzes fazem. Depois peça ajuda à Coolab ou à [comunidade do LibreMesh](https://libremesh.org/communication.html).',
        },
      ],
    },
  ],
}
