// Comandos simulados para o "terminal" do LibreMesh Explorer.
// Nada é executado de verdade: cada comando devolve uma saída realista e fixa.

export type TermColor = 'green' | 'red' | 'cyan' | 'yellow' | 'dim'

export type TermLine = string | { t: string; c?: TermColor }

export interface TermCommand {
  name: string
  description: string
  run: (args: string[]) => TermLine[]
}

const L = (t: string, c?: TermColor): TermLine => (c ? { t, c } : t)

const HOSTNAME = 'libremesh-4a2c'

function genCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let s = ''
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return s
}

export const commands: TermCommand[] = [
  {
    name: 'hostname',
    description: 'mostra o nome deste nó',
    run: () => [HOSTNAME],
  },
  {
    name: 'whoami',
    description: 'mostra o usuário atual',
    run: () => ['root'],
  },
  {
    name: 'uname',
    description: 'mostra a versão do sistema',
    run: () => [`Linux ${HOSTNAME} 6.6.44 #0 SMP mips GNU/Linux`],
  },
  {
    name: 'ip',
    description: 'ip link / addr / route — interfaces, endereços e rotas',
    run: (args) => {
      if (args[0] === 'route' || args[0] === 'r') {
        return [
          L(`default via 10.13.0.1 dev br-lan proto babel onlink`, 'cyan'),
          L(`10.13.0.0/24 dev br-lan proto static scope link src 10.13.0.1`, 'green'),
          `10.42.0.0/16 via ca:fe:00:aa:bb:cc dev bat0 proto babel`,
        ]
      }
      if (args[0] === '-6') args = args.slice(1)
      if (args[0] === 'addr' || args[0] === 'address' || args[0] === 'a') {
        return [
          L(`7: br-lan: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP`),
          `    link/ether ca:fe:00:11:22:37 brd ff:ff:ff:ff:ff:ff`,
          L(`    inet 10.13.0.1/24 brd 10.13.0.255 scope global br-lan`, 'green'),
          `    inet6 fe80::c8fe:ff:fe11:2237/64 scope link`,
        ]
      }
      return [
        `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN`,
        `    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00`,
        `2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP`,
        `    link/ether c0:ff:ee:4a:2c:01 brd ff:ff:ff:ff:ff:ff`,
        `3: wlan0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP`,
        `    link/ether ca:fe:00:11:22:33 brd ff:ff:ff:ff:ff:ff`,
        `4: wlan0-mesh: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP`,
        `    link/ether ca:fe:00:11:22:34 brd ff:ff:ff:ff:ff:ff`,
        `5: wlan0-ap: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP`,
        `    link/ether ca:fe:00:11:22:35 brd ff:ff:ff:ff:ff:ff`,
        L(`6: bat0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP`, 'cyan'),
        `    link/ether ca:fe:00:11:22:36 brd ff:ff:ff:ff:ff:ff`,
        L(`7: br-lan: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP`, 'green'),
        `    link/ether ca:fe:00:11:22:37 brd ff:ff:ff:ff:ff:ff`,
      ]
    },
  },
  {
    name: 'iw',
    description: 'iw dev — mostra os rádios Wi-Fi',
    run: () => [
      `phy#0`,
      `        Interface wlan0`,
      `                ifindex 3`,
      `                type managed`,
      `phy#1`,
      `        Interface wlan1`,
      `                ifindex 4`,
      `                type managed`,
    ],
  },
  {
    name: 'batctl',
    description: 'batctl n / o / gw — vizinhos, origens e gateway',
    run: (args) => {
      if (args[0] === 'n') {
        return [
          L(`[B.A.T.M.A.N. adv 2024.2, MainIF/MAC: wlan0-mesh/ca:fe:00:11:22:34 (bat0)]`, 'cyan'),
          `   Neighbor              last-seen`,
          L(`*  ca:fe:00:aa:bb:cc    0.180s`, 'green'),
          `   ca:fe:00:dd:ee:ff    1.230s`,
          `   ca:fe:00:11:aa:99    3.010s`,
        ]
      }
      if (args[0] === 'o') {
        return [
          L(`[B.A.T.M.A.N. adv 2024.2, MainIF/MAC: wlan0-mesh/ca:fe:00:11:22:34 (bat0)]`, 'cyan'),
          `   Originator            last-seen ( throughput) Nexthop            [outgoingIF]`,
          L(` * ca:fe:00:aa:bb:cc    0.180s ( 144.4) ca:fe:00:aa:bb:cc [ wlan0-mesh]`, 'green'),
          `   ca:fe:00:dd:ee:ff    1.230s (  65.0) ca:fe:00:aa:bb:cc [ wlan0-mesh]`,
          `   ca:fe:00:11:aa:99    3.010s (  36.0) ca:fe:00:dd:ee:ff [ wlan0-mesh]`,
        ]
      }
      if (args[0] === 'gw') {
        return [
          L(`[B.A.T.M.A.N. adv 2024.2, MainIF/MAC: wlan0-mesh/ca:fe:00:11:22:34 (bat0)]`, 'cyan'),
          L(`   Gateway            ( throughput) Nexthop            [outgoingIF]`, 'yellow'),
          L(`=> ca:fe:00:aa:bb:cc ( 144.4) ca:fe:00:aa:bb:cc [ wlan0-mesh]`, 'green'),
        ]
      }
      return [`uso: batctl n  |  batctl o  |  batctl gw`]
    },
  },
  {
    name: 'cat',
    description: 'cat /etc/config/lime-community — perfil da comunidade',
    run: (args) => {
      if (args[0]?.includes('lime-community')) {
        return [
          `config lime 'community'`,
          L(`        option name 'RedeLivre'`, 'green'),
          L(`        option ap_ssid 'RedeLivre'`, 'green'),
          `        option hostname '${HOSTNAME}'`,
        ]
      }
      return [`cat: ${args[0] ?? ''}: arquivo não encontrado`, L('(tente: cat /etc/config/lime-community)', 'dim')]
    },
  },
  {
    name: 'lime-config',
    description: '(re)gera a configuração do nó',
    run: () => [
      L(`[lime-config] hardware_detection... ok`, 'dim'),
      L(`[lime-config] wireless... ok`, 'dim'),
      L(`[lime-config] network... ok`, 'dim'),
      L(`[lime-config] firewall... ok`, 'dim'),
      L(`[lime-config] system... ok`, 'dim'),
      L(`[lime-config] pronto → /etc/config/lime-autogen`, 'green'),
    ],
  },
  {
    name: 'nft',
    description: 'nft list … — regras de firewall do Pirania',
    run: (args) => {
      const [list, kind, family, table, name] = args
      if (list === 'list' && family === 'inet' && table === 'pirania') {
        if (kind === 'set' && name === 'pirania-auth-macs') {
          return [
            `table inet pirania {`,
            L(`        set pirania-auth-macs {`, 'cyan'),
            `                type ether_addr`,
            L(`                elements = { 00:11:22:33:44:55 }`, 'green'),
            `        }`,
            `}`,
          ]
        }
        if (kind === 'chain' && name === 'pirania_prerouting') {
          return [
            `table inet pirania {`,
            L(`        chain pirania_prerouting {`, 'cyan'),
            L(`                ip daddr @pirania-allowlist-ipv4 accept`, 'green'),
            L(`                ip6 daddr @pirania-allowlist-ipv6 accept`, 'green'),
            L(`                udp dport { 67, 68 } accept`, 'green'),
            L(`                udp dport { 546, 547 } accept`, 'green'),
            L(`                ether saddr @pirania-auth-macs accept`, 'green'),
            L(`                tcp dport 80 redirect to :59080`, 'yellow'),
            L(`                udp dport 53 redirect to :59053`, 'yellow'),
            `                tcp dport 443 return`,
            L(`                drop`, 'red'),
            `        }`,
            `}`,
          ]
        }
        if (kind === 'chain' && name === 'pirania_forward') {
          return [
            `table inet pirania {`,
            L(`        chain pirania_forward {`, 'cyan'),
            L(`                ether saddr @pirania-auth-macs return`, 'green'),
            L(`                udp dport 53 return`, 'green'),
            L(`                ip daddr @pirania-allowlist-ipv4 return`, 'green'),
            L(`                ip6 daddr @pirania-allowlist-ipv6 return`, 'green'),
            L(`                tcp dport 443 ether saddr != @pirania-auth-macs reject with tcp reset`, 'red'),
            `        }`,
            `}`,
          ]
        }
      }
      return [
        L('tente um destes:', 'dim'),
        'nft list chain inet pirania pirania_prerouting',
        'nft list chain inet pirania pirania_forward',
        'nft list set inet pirania pirania-auth-macs',
      ]
    },
  },
  {
    name: 'voucher',
    description: 'voucher list / add / activate — vouchers do Pirania',
    run: (args) => {
      if (args[0] === 'add') {
        const name = args[1] ?? 'visitante'
        const code = genCode()
        return [
          L(`Voucher criado: ${code}`, 'green'),
          `  nome: ${name}`,
          `  duração: 60 minutos (começa na ativação)`,
        ]
      }
      if (args[0] === 'activate') {
        const code = args[1] ?? genCode()
        const mac = args[2] ?? '00:11:22:33:44:55'
        return [
          L(`Voucher ${code} ativado!`, 'green'),
          `  MAC autorizado: ${mac}`,
          `  acesso liberado por 60 minutos`,
        ]
      }
      return [
        L(`ID       NOME       CODIGO    MAC                EXPIRA`, 'cyan'),
        `Q3TJZS   amiga      ZRJUXN    xx:xx:xx:xx:xx:xx  -`,
        `A7K2PL   visita     H8WQ2M    00:11:22:33:44:55  2024-09-08 00:48`,
      ]
    },
  },
  {
    name: 'ping',
    description: 'ping <host> — testa a conexão',
    run: (args) => {
      const host = args[0] ?? '8.8.8.8'
      return [
        `PING ${host} (${host}): 56 data bytes`,
        `64 bytes from ${host}: seq=0 ttl=116 time=24.3 ms`,
        `64 bytes from ${host}: seq=1 ttl=116 time=23.1 ms`,
        `64 bytes from ${host}: seq=2 ttl=116 time=25.0 ms`,
        `--- ${host} ping statistics ---`,
        L(`3 packets transmitted, 3 packets received, 0% packet loss`, 'green'),
      ]
    },
  },
  {
    name: 'nslookup',
    description: 'nslookup <host> — descobre o IP de um nome (DNS)',
    run: (args) => {
      const host = args[0] ?? 'coolab.org'
      return [
        `Server:  10.13.0.1`,
        `Address: 10.13.0.1#53`,
        ``,
        L(`Name:    ${host}`, 'cyan'),
        L(`Address: 123.45.67.89`, 'green'),
      ]
    },
  },
  {
    name: 'route',
    description: 'route -n — tabela de rotas (formato clássico)',
    run: (args) => {
      if (args[0] === '-n') {
        return [
          L(`Kernel IP routing table`, 'yellow'),
          `Destination     Gateway         Genmask         Flags Metric Ref    Use Iface`,
          L(`0.0.0.0         10.13.0.1       0.0.0.0         UG    0      0        0 br-lan`, 'cyan'),
          `10.13.0.0       0.0.0.0         255.255.255.0   U     0      0        0 br-lan`,
          `10.42.0.0       0.0.0.0         255.255.0.0     U     0      0        0 bat0`,
        ]
      }
      return [`uso: route -n`]
    },
  },
  {
    name: 'df',
    description: 'df -h — espaço em disco',
    run: () => [
      `Filesystem                Size      Used Available Use% Mounted on`,
      `ubi0:overlay             48.0M      6.5M     41.5M  14% /overlay`,
      `tmpfs                    29.4M     56.0K     29.3M   0% /tmp`,
    ],
  },
  {
    name: 'uptime',
    description: 'há quanto tempo o nó está ligado',
    run: () => [` 12:34:56 up 1 day,  0:12,  load average: 0.05, 0.10, 0.09`],
  },
  {
    name: 'logread',
    description: 'mostra o log do sistema',
    run: () => [
      L(`Wed Sep  8 12:00:00 2024 daemon.notice netifd: Network device 'wlan0' link is up`, 'dim'),
      L(`Wed Sep  8 12:00:01 2024 daemon.notice netifd: Interface 'wlan0-mesh' is now up`, 'dim'),
      L(`Wed Sep  8 12:00:02 2024 daemon.info lime-config: configuration applied`, 'dim'),
      L(`Wed Sep  8 12:00:03 2024 daemon.notice pirania: captive-portal started`, 'dim'),
      L(`Wed Sep  8 12:00:05 2024 daemon.info batman-adv: bat0: IGMP/MLD reporting enabled`, 'dim'),
      L(`Wed Sep  8 12:00:07 2024 daemon.notice dnsmasq: started, version 2.90 cachesize 150`, 'dim'),
    ],
  },
  {
    name: 'wifi',
    description: 'wifi status — estado dos rádios',
    run: (args) => {
      if (args[0] === 'status') {
        return [
          `{`,
          `  "radio0": {`,
          L(`    "up": true,`, 'green'),
          `    "channel": 11,`,
          `    "band": "2g",`,
          `    "htmode": "HT20"`,
          `  },`,
          `  "wlan0": {`,
          L(`    "up": true,`, 'green'),
          `    "mode": "ap",`,
          L(`    "ssid": "RedeLivre"`, 'green'),
          `  },`,
          `  "wlan0-mesh": {`,
          L(`    "up": true,`, 'green'),
          `    "mode": "mesh"`,
          `  }`,
          `}`,
        ]
      }
      return [`uso: wifi status`]
    },
  },
  {
    name: 'ubus',
    description: 'ubus call … — consulta o barramento do sistema',
    run: (args) => {
      if (args[0] === 'call' && args[1] === 'network.interface') {
        return [
          `{`,
          `  "interface": [`,
          `    {`,
          L(`      "interface": "br-lan",`, 'green'),
          `      "up": true,`,
          `      "ipv4-address": [ { "address": "10.13.0.1", "mask": 24 } ],`,
          `      "uptime": 86400`,
          `    },`,
          `    {`,
          L(`      "interface": "bat0",`, 'cyan'),
          `      "up": true`,
          `    }`,
          `  ]`,
          `}`,
        ]
      }
      return [
        `{`,
        L(`  "hostname": "${HOSTNAME}",`, 'green'),
        `  "community": "RedeLivre",`,
        `  "ap_ssid": "RedeLivre",`,
        `  "neighbors": 3,`,
        `  "gateway": "10.13.0.1",`,
        `  "uptime": 86400,`,
        `  "load": [ 0.05, 0.10, 0.09 ],`,
        `  "memory": { "total": 65536, "free": 32768 }`,
        `}`,
      ]
    },
  },
]

export function execute(rawName: string, args: string[]): TermLine[] {
  const cmd = commands.find((c) => c.name === rawName)
  if (cmd) return cmd.run(args)
  return [L(`-ash: ${rawName}: not found`, 'red')]
}

export function helpLines(): TermLine[] {
  const rows = commands.map((c) => `  ${c.name.padEnd(12)} ${c.description}`)
  return [
    L('Comandos disponíveis (simulados):', 'yellow'),
    ...rows,
    '',
    L('Dica: use ↑/↓ para o histórico e "clear" para limpar.', 'dim'),
  ]
}
