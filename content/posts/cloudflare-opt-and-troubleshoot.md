---
title: "Cloudflare 优选救砖、REALITY 偷自己与实战排障手册"
date: 2026-12-31T11:10:00+08:00
categories: ["折腾实战"]
tags: ["代理搭建", "排障指南"]
description: "IP 被墙用 Cloudflare 小黄云优选救砖（4 连拍）、自有域名 REALITY 偷自己（2 连拍），以及 Oracle/AWS 放行端口、高频真实报错定位与客户端兼容排障速查。"
tagline: "IP 被墙优选救砖、自有域名偷自己，以及生产环境高频故障 1 分钟定位。"
cover: "/covers/clouds.jpg"
---

这篇手册汇总我们在大量实机部署和维护中碰到的高频故障，加上 **Cloudflare 小黄云优选救砖（4 连拍）**、**自有域名 REALITY 偷自己（2 连拍）**，以及 Oracle / AWS 放行端口和客户端兼容排障。同时适用 [Xray & 3x-ui 一键脚本](/posts/xray-beginner-guide/) 和 [sing-box 极简一键脚本](/posts/singbox-beginner-guide/)。

---

## 一、IP 被墙或晚高峰卡顿：Cloudflare CDN 优选救砖

VPS 公网 IP 被墙，或者廉价普通机房晚高峰丢包严重时，只要把自己的域名托管到 Cloudflare，照下面 3 步就能把节点救活，并切到企业优选 IP 段跑高速（没有域名请直接用免域名的 REALITY 或 Hysteria 2）。

### 1.1 在 Cloudflare 添加小黄云 A 记录

登录 Cloudflare 后台 -> 选中域名 -> 左侧点 `DNS` -> 添加一条 `A` 记录。名称填子域名（例如 `cf`），IPv4 地址填 VPS 公网 IP，**代理状态必须点亮橙色小黄云（已代理）**，点保存：

![添加 A 记录并点亮橙色小黄云（已代理）](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_cf_dns.png)

### 1.2 把 SSL/TLS 加密模式设为「完整（Full）」

左侧点 `SSL/TLS` -> `概述`，把加密模式改为 **「完整（Full）」** 并保存。不要选「灵活（Flexible）」（会重定向死循环连不上），也不要选「完整（严格）」（脚本默认签发 10 年自签证书，选严格必报 526，除非你自己换了正规证书）：

![SSL/TLS 加密模式选择「完整（Full）」并保存](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_cf_ssl_full.png)

如果你用的是 **sing-box 方案 2（VLESS + WS + TLS）**，顺手点进左侧 `Network（网络）`，确认 **WebSockets** 开关处于开启状态。

### 1.3 VPS 跑脚本选模式 `[2]`，一次拿到 3 条跨段优选链接

在 VPS 上跑 `setup.sh`（或 `pure.sh` / `singbox.sh`）-> 选 **`[2]` Cloudflare CDN 优选** -> 回源端口回车默认 `2053` -> 输入 `cf.你的域名.com`。脚本把优选入口错开在 4 个独立的 CF 企业 IP 段（`104.18.*` / `172.64.*` / `162.159.*` / `104.16.*`，也支持填 CloudflareST 自测 IP），直接回车选 `[1]` 即可：

![脚本选模式 [2]，4 个独立 CF IP 段优选入口任选](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_cf_opt_menu.png)

跑完后终端会打印主选优选二维码，同时附带 2 条跨 IP 段备用链接。全部导入客户端后本地一键测真连接延迟，哪个 IP 段在你家宽带最快就切哪个：

![部署完成自动输出主选 + 2 条跨段备用链接](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_cf_opt_3links.png)

### Cloudflare 优选三条铁律

1. **端口白名单**：CF 免费版小黄云 HTTPS 只支持固定 6 个端口（`443 / 2053 / 2083 / 2087 / 2096 / 8443`），云厂商安全组记得放行对应的 TCP 端口。
2. **换优选不改 Host 和 SNI**：后续在客户端手动换其他优选 IP 或优选域名时，**只改「服务器地址（Address / server）」**，`Host` 和 `SNI` 必须保留你自己的 CF 域名不变。
3. **XHTTP 防假死与 Origin Rule 443 回源**：
   - 使用 `VLESS + XHTTP + TLS` 时，服务端 `xhttpSettings.mode` **必须显式设为 `"packet-up"`**（留空或 `"auto"` 在小火箭过 CF 缓冲层时很容易出现「能打开 Google 首页，点搜索结果卡死 / 后台 0 流量」的假死），客户端链接务必带上 `&fp=chrome`。
   - 如果 443 端口已经留给 REALITY，让 CF-XHTTP/WS 监听在 `2053`，再去 Cloudflare 后台 `Rules -> Origin Rules` 把 `cf.你的域名` 的 `443` 回源到 `2053`，客户端就能继续走标准 `443` 端口穿透校园网和公司防火墙。

### Cloudflare 常见状态码速查

- **`521`**：云厂商安全组没放行 TCP 2053（或自定义回源端口），或者服务端 Xray / sing-box 进程没跑起来。
- **`522`**：DNS 的 A 记录 IP 填错了，或者源站监听端口和 CF 回源端口对不上。
- **`525` / `526`**：Cloudflare `SSL/TLS` 模式选错，切回 `Full（完整）` 即可。
- **导入后完全不通**：检查客户端里是不是把 `Host` 或 `SNI` 误改成了优选 IP。

---

## 二、进阶：有自有域名想做「REALITY 偷自己」

手里有闲置域名、想消除机房 IP 与外部大厂 SNI 之间的 ASN 差异，2 步就能搞定：

### 2.1 在 Cloudflare 添加灰云 A 记录

在 Cloudflare 添加一条指向本机 IP 的 `A` 记录（如 `self`），代理状态**必须关掉小黄云**，保持灰色「仅 DNS」：

![添加灰云（仅 DNS）A 记录，务必关闭小黄云](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_self_steal_dns.png)

### 2.2 脚本 SNI 菜单选 `[5]` 偷自己域名

跑 `setup.sh` 选模式 `[1]` -> 到 SNI 菜单时选 **`[5]` 偷自己域名** 并输入域名。脚本会自动装 Caddy、签发 Let's Encrypt TLS 1.3 证书、把回落指向 `127.0.0.1:8443`，并用独立 `nftables` 规则封锁外网直连 8443。部署完在浏览器打开 `https://你的域名`，看到正常网页就算验收通过：

![REALITY SNI 菜单选 [5] 偷自己域名全自动部署](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_self_steal_menu.png)

---

## 三、云厂商端口放行与 3x-ui 本地面板访问

### 1. 如何访问锁死在 `127.0.0.1` 的 3x-ui 面板

为了防止公网暴力扫面板和明文暴露，脚本默认把 3x-ui 面板绑定在 `127.0.0.1` 并关闭公网 `2096` 订阅口。在自己电脑终端运行脚本最后打印的 SSH 隧道命令：

```bash
ssh -N -L 127.0.0.1:<面板端口>:127.0.0.1:<面板端口> root@<VPS_IP>
```

保持终端窗口别关，本地浏览器打开 `https://127.0.0.1:<面板端口>/<面板路径>` 就能安全登录后台（自签证书提示点「高级 -> 继续前往」即可）。

### 2. Oracle Cloud（甲骨文）ARM 与 AWS 放行端口

- **架构兼容**：两套一键脚本都原生支持 `amd64` 和 `arm64`（`aarch64`），甲骨文 ARM 机直接跑，不会报 `exec format error`。
- **云后台防火墙**：在 AWS Security Group 或甲骨文 VCN Security List 里放行入站 TCP `443`（或自定义端口）；启用 Hysteria 2 时另行放行 UDP `8443` 与 `20000-50000`。
- **甲骨文镜像自带阻断**：甲骨文官方 Ubuntu / Debian 镜像默认自带 `iptables` 的 `REJECT` 规则，只开网页后台还不够，必须在系统里放行对应入站端口或清理镜像自带阻断规则。

---

## 四、一线高频真实报错 1 分钟定位

### 1. `REALITY: received real certificate`（拿到伪装站真证书被拒连）

自 Xray `v26.7.11+` 起，如果 `realitySettings.minClientVer` 留空 `""`，服务端默认强制客户端版本 `>= 26.3.27`，Mihomo / sing-box 和部分旧版小火箭握手会直接失败。在服务端 `realitySettings` 里显式写入 `"minClientVer": "1.0.0"` 后重启 Xray 即可（我们的脚本已默认写好）。

### 2. VPS 上进程 `active` 零报错，三网全员突然连不上

多半是所选的 REALITY 伪装站后台维护，关掉了 `TLS 1.3` 或 `ALPN h2`（部分 `.gov` 或企业官网偶尔会这样）。在 VPS 上执行下面这行命令就能 3 秒验证：

```bash
openssl s_client -connect 你的SNI域名:443 -servername 你的SNI域名 -tls1_3 -alpn h2 </dev/null
```

输出里缺 `TLSv1.3` 或 `ALPN protocol: h2` 时，立刻换一个健康的非 CF 海外站（可参考 [48 站实时巡检看板](https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md)）。选站避开有国内 CDN 的微软/苹果域名、套了 Cloudflare 的站，以及 `.gov` 后缀。

### 3. 家宽落地或机房因 BT 下载吃 DMCA 警告、路由分流失效

Xray 路由里的 `"protocol": ["bittorrent"]` 完全依赖入站开启 **Sniffing（协议嗅探）**；没开的话，挂着节点开迅雷下盗版，家宽运营商会直接发 DMCA 警告甚至销户。开启 Sniffing 时务必同时勾上 **`routeOnly: true`**（只做路由判断，不改写客户端原本连接的目标 IP，避免破坏 CF 优选 IP 和游戏直连）。

### 4. 重启后 `BBR` / `tcp_fastopen` 被系统打回默认值

Debian / Ubuntu 云镜像自带 `/usr/lib/sysctl.d/99-sysctl.conf`，按 ASCII 字典序 `s > p`。如果把调优文件命名为 `99-proxy-tuning.conf`，重启时会被系统自带文件覆盖。调优文件名必须写成 **`99-zzz-proxy-tuning.conf`**（字典序垫底），并在 `/etc/modules-load.d/99-proxy.conf` 里预加载 `tcp_bbr` 和 `nf_conntrack`。

### 5. 为什么要默认封禁出站 `TCP 25`（SMTP）

封 `TCP 25` 是为了防节点被滥用发垃圾邮件，避免机房开 Abuse 罚单（单次常见 20 美元起）或住宅家宽 IP 进黑名单。日常网页邮箱和手机/电脑邮件客户端全部走 `443` / `465` / `587` / `993` 等加密端口，封禁 25 端口不影响正常收发邮件。

### 6. 跨境 VPS 选 `BBRv1 + fq` 还是 `BBRv3`

在晚高峰丢包 5%~10% 的跨境公网 VPS 上，Linux 主线自带的 **`BBRv1 + fq`** 重传更积极，实际单流吞吐更高；BBRv3 为了照顾和 CUBIC 公平共存，遇丢包时降速偏保守，跨境场景下反而容易压低吞吐，没必要盲目换内核装 BBRv3。

---

## 五、主流客户端兼容对照与翻车速查

| 协议方案 | v2rayN (Win) | v2rayNG (Android) | Shadowrocket (iOS) | Clash Party / FlClash (Mihomo) |
| :--- | :--- | :--- | :--- | :--- |
| **VLESS + XHTTP + REALITY** | 推荐（最新版） | 推荐（最新版） | 支持 | 建议改用 raw + Vision |
| **VLESS + raw + REALITY + Vision** | 全支持 | 全支持 | 全支持 | 全支持 |
| **Cloudflare CDN (XHTTP / WS + TLS)** | 全支持 | 全支持 | 全支持 | WS 全支持 |
| **Hysteria 2 + 端口跳跃** | 全支持 | 全支持 | 全支持 | 全支持 |

### 常见客户端翻车速查

- **v2rayNG 测 Hysteria 2 一直显示 `-1 ms`**：列表默认测速是 TCPing，而 Hy2 是纯 UDP 协议，必然拒绝 TCP 探测。直接连上去看视频，或点右上角菜单选「测试全部配置真实连接」。
- **Hysteria 2 连上几秒就断流（`timeout: no recent network activity`）**：漏了 `&mport=20000-50000` 端口跳跃参数，单 UDP 端口触发了省网 QoS 限流。检查分享链接里是否带完整 `mport` 参数。
- **v2rayNG 报 `BrutalUp must be at least 65536`**：v2rayNG 里的带宽单位是 Byte/s，下行填 `35000000`、上行填 `6000000`；小火箭和 Clash 系单位是 Mbps，直接填 `300` 和 `50`。
- **Windows v2rayN 开 TUN 测速 `-1` 且 CPU 飙高**：同时开了系统代理和 TUN，或者本机有多块虚拟网卡导致路由回环。日常网页浏览关掉 TUN、只开「自动配置系统代理」；需要全局 TUN 打游戏优先用 Clash Party / FlClash 或 sing-box。
- **测速虚高或显示 20ms 到美国**：中转节点用 **Connect / URL Test**，自建直连节点用 **TCPing / RTT**；Clash Party / FlClash 桌面端记得打开 **「统一延迟」**（详见 [节点测速真相与卡顿排障指南](/posts/qos-router-and-tg-troubleshoot/)）。
- **开代理后淘宝、微信变慢**：切回 **Rule 规则模式**，国内 DNS 填 `223.5.5.5` / `119.29.29.29`、海外走远端解析（详见 [客户端分流、TUN 模式与 DNS 防泄露](/posts/dns-split-and-leak/)）。
- **访问 Google / Claude 报 SSL 错误**：先校准本地电脑系统时间，再排查杀毒软件的 HTTPS 扫描功能。
