// Etapas e textos que valem para qualquer aparelho. Os ids já estão publicados: não renomeie.
import type { Block, Rich, SimulatorFiles, Stage, Trouble } from './types'

export const checksumBlocks: Block[] = [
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
]

/** do OpenWrt para o LibreMesh, pela LuCI */
export const libremeshStage = (files: SimulatorFiles, name: string): Stage => ({
  id: 'libremesh',
  title: 'Instalar o LibreMesh',
  goal: 'Passar do OpenWrt para o LibreMesh.',
  blocks: [
    { kind: 'simulator', scene: 'openwrt', files },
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
      text: `Se o OpenWrt disser que a imagem **não é compatível**, não use a opção de forçar. Confira se o arquivo é mesmo o do ${name}.`,
    },
  ],
  checks: [
    { id: 'sem-config', text: 'Desmarquei a opção de manter as configurações.' },
    { id: 'enviado', text: 'Enviei o arquivo **sysupgrade** do LibreMesh e esperei a gravação terminar.' },
  ],
})

export const accessStage = (wan: Rich): Stage => ({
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
      text: `Para levar internet à rede, ligue um cabo do modem à ${wan}. Para formar a mesh, repita a instalação em outro roteador e ligue os dois por perto: eles se encontram sozinhos.`,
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
})

export const askForHelp: Trouble = {
  id: 'ajuda',
  symptom: 'Nada disso resolveu',
  blocks: [
    {
      kind: 'text',
      text: 'Pare e não grave mais nada. Anote o modelo, a versão, os nomes dos arquivos e o que as luzes fazem. Depois peça ajuda à Coolab ou à [comunidade do LibreMesh](https://libremesh.org/communication.html).',
    },
  ],
}
