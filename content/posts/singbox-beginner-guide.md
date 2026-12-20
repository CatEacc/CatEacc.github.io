---
title: "256M 小鸡 sing-box 一键搭建保姆图文教程"
date: 2026-12-11T19:05:00+08:00
tags: ["sing-box", "Hysteria2", "图文教程", "新手搭建", "教程"]
description: "零基础手把手 256M 小鸡 sing-box 一键搭建保姆图文教程：仅占 20MB 内存，自动配好 VLESS-REALITY 与 Hysteria 2 端口跳跃、BBRv1 优化与全端导入排障。"
---
这篇教程专为**零基础新手**和 **256MB / 512MB 低配小鸡** 准备。只要你会用电脑复制粘贴，跟着下面 6 步走，5 分钟就能搭出一台常驻仅占 **~20MB 内存**、同时支持 **VLESS-REALITY + Hysteria 2 端口跳跃** 的生产级节点。

---

## 第 0 步：先花 10 秒确认，你需要自建还是直接用真家宽？

- **如果核心诉求是稳用 Claude、ChatGPT、TikTok 或跨境电商**：普通机房 IP 容易触发风控；如果不想自己折腾买机房、配中转、验真家宽，可以直接用我们自营的 **[LooriHost 原生双 ISP 住宅家宽](https://cateacc.github.io/residential.html)**（美国 AT&T / Verizon & 台湾 HiNet 静态住宅落地 + DMIT CN2 GIA 双线主备中转，实测与报价直接私信 [@yuanshenSHBot](https://t.me/yuanshenSHBot)）。
- **如果你想用便宜小鸡自建，或者需要晚高峰抗丢包的 Hysteria 2 节点**：继续往下照抄就行。

---

## 第 1 步：准备一台 VPS 并记下 3 个登录信息

1. **系统推荐**：优先选 **Debian 12（64 位）**，装完基础系统只占约 90MB 内存，256MB 小鸡也能留出充裕余量。
2. **三网主力机房参考**（链接含推广返佣，官网同价；选线规律见 [三网线路怎么选](https://cateacc.github.io/posts/three-network-routes/)）：
   - **[BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)**：洛杉矶 CN2 GIA-E 稳如磐石，KiwiVM 面板 30 秒重装系统，支持支付宝；
   - **[DMIT](https://www.dmit.io/aff.php?aff=27495)**：美西 Pro / EB 与亚太顶级优化线，晚高峰低抖动。
3. **记下 3 项信息**：公网 IP、SSH 端口（默认 `22`，**搬瓦工是随机 5 位端口**，在 KiwiVM 首页查看）、`root` 密码。

---

## 第 2 步：用电脑自带终端登录 VPS（零安装软件）

- **Windows**：按 **`Win + R`** -> 输 **`cmd`** 回车；
- **macOS**：按 **`Command + 空格`** -> 搜 **`终端`** 回车。

输入登录命令（把 `端口` 和 `你的IP` 换成真实数字）：

```bash
ssh -p 端口 root@你的IP
```

- 首次连接问 `(yes/no)?` -> 输入 **`yes`** 回车；
- 输密码时屏幕**什么都不显示**（正常保护），复制密码后在 Windows cmd 里**点一下鼠标右键即可粘贴**，然后直接按回车；
- 出现 `root@xxx:~#` 就登进来了。

---

## 第 3 步：一键安装 sing-box（自动配好 REALITY + Hy2 端口跳跃）

复制整行命令，在终端里点右键粘贴并回车：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/singbox.sh)
```

![sing-box 交互菜单实拍](https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/docs/singbox_menu.png)

### 新手推荐装哪两个协议？
最稳妥的是**同机双协议共存**（互为备份）：
1. **VLESS-REALITY Vision（日常主力）**：走 TCP，免域名证书，抗检测强，不受运营商 UDP 限速影响；
2. **Hysteria 2（晚高峰烂网救星）**：走 QUIC/UDP，靠 Brutal 固定速率补偿和 `20000-50000` **nftables 端口跳跃**，在晚高峰 15%~20% 丢包下依然能把 4K 视频拉满（原理解析见 [Hysteria 2 深度拆解](https://cateacc.github.io/posts/hysteria2-deep-dive/)）。

脚本会自动完成：
- 按内存分档防 OOM + 开启跨境吞吐更强的 **`BBRv1 + fq`**（实测在 5%~10% 跨境丢包下，BBRv1 吞吐高于更保守的 BBRv3）；
- 双层默认封禁出站 **`TCP 25`** 防发信封机；
- 自动适配 `sing-box v1.14+` 新版路由（自动写入 `sniff` + `resolve` 防止回国域名绕过拦截）；
- 自动输出通用链接、二维码、Clash/Mihomo YAML 与 Loon 配置。用鼠标选中链接点右键即可复制。

---

## 第 4 步：全平台客户端导入与必开设置

- **Windows**：推荐 **[v2rayN](https://github.com/2dust/v2rayN/releases)**（按 `Ctrl + V` 导入，底部开「自动配置系统代理」+「Tun 模式」）或 **[FlClash](https://github.com/chen08209/FlClash/releases)**。
- **macOS**：推荐 **[FlClash](https://github.com/chen08209/FlClash/releases)** 或 **[Clash Party](https://github.com/mihomo-party-org/clash-party/releases)**（选 **Rule 规则模式 + TUN**，并在设置里打开 **「统一延迟」**）。
- **Android**：推荐 **[v2rayNG](https://github.com/2dust/v2rayNG/releases)** 或 **FlClash**。
- **iOS**：使用 **Shadowrocket（小火箭）**扫码或粘贴导入；直连节点测速请把测速方法设为 **TCP**。

---

## 第 5 步：4 条必看防坑习惯（用完不再踩雷）

1. **别开 Global 全局模式**：日常一律用 **Rule（规则模式）**，否则淘宝/微信绕海外变慢还容易弹风控（详见 [代理模式与 TUN](https://cateacc.github.io/posts/proxy-modes-and-tun/) 和 [DNS 分流](https://cateacc.github.io/posts/dns-split-and-leak/)）。
2. **Hy2 带宽别乱填**：如果手动修改 Hy2 客户端上下行带宽，请按家里真实物理宽带如实填写（不要盲目填 1000Mbps），否则会疯狂发废包把路由器缓冲打满。
3. **10 秒防漏验收**：连通后打开 **[CatEacc 100 分网络防泄漏在线自检](https://cateacc.github.io/check.html)**，确认出口 IP、WebRTC、DNS 与时区无泄露。
4. **AI 高风控账号隔离**：跑 Claude / ChatGPT 建议配合 70KB 的 **[ZeroLeak 隔离工作台](https://github.com/CatEacc/ZeroLeak)** 与真双 ISP 家宽（详见 [挑真家宽 6 条硬规则](https://cateacc.github.io/posts/residential-isp-check/)）。

---

## 第 6 步：连不上 / 断流？30 秒对照排障

| 遇到的现象 | 真实原因与 1 步解法 |
| --- | --- |
| Hy2 延迟正常但频繁断流 | 部分省份宽带（如福建等）或校园网对海外 UDP 做定向干扰，**立刻切回同机部署的 VLESS-REALITY 节点**即可。 |
| 刚装完连不上 | 1）检查云厂商安全组是否放行 TCP 端口和 Hy2 UDP 端口段（`20000-50000`）；2）用 `https://tcp.ping.pe/` 测端口通不通。 |
| Telegram 图片发不出、转圈 | 群和频道太多占满带宽：去 TG 设置关闭群组/频道「自动下载媒体」，并用 `downdetector.com` 确认非官方宕机。 |
| 千兆宽带挂路由器只跑一两百兆 | 家用路由器低频 CPU 扛不住 Hy2 实时加密算力，改回电脑/手机本机跑代理（详见 [QoS 与路由器瓶颈排障](https://cateacc.github.io/posts/qos-router-and-tg-troubleshoot/)）。 |
