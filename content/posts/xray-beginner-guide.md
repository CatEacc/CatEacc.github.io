---
title: "Xray 一键搭建保姆图文教程（从买 VPS 到全端导入）"
date: 2026-12-17T15:20:00+08:00
tags: ["Xray", "图文教程", "新手搭建", "教程"]
description: "零基础手把手 Xray 一键搭建保姆图文教程：从三网选 VPS（搬瓦工/DMIT）、自带终端 SSH 登录、一键部署 VLESS-REALITY / 3x-ui 到全端导入与 30 秒排障。"
---
这篇教程专门写给**从来没碰过 Linux 服务器的新手**。只要你会用电脑复制粘贴，跟着下面 6 步一步步操作，5 分钟就能亲手搭好一台稳定、加密强、默认防封的 Xray 节点。

---

## 第 0 步：先花 10 秒想清楚，你需不需要自己折腾？

- **如果你主要用来跑 Claude、ChatGPT、TikTok 或跨境电商**：普通机房 VPS 搭出来的节点是「机房 IP」，容易触发 AI 和平台风控。如果不想自己买机房 + 搭中转 + 找真家宽落地，可以直接用我们自营的 **[LooriHost 原生双 ISP 住宅家宽](https://cateacc.github.io/residential.html)**（美国 AT&T / Verizon & 台湾 HiNet 静态住宅落地 + DMIT CN2 GIA 双线主备中转，开箱即用，实测与报价直接私信 Telegram 客服 [@yuanshenSHBot](https://t.me/yuanshenSHBot)）。
- **如果你想自己动手拥有一台专属节点，或者准备买中转机自建**：往下照抄就行，非常简单。

---

## 第 1 步：买一台靠谱的海外 VPS（避坑 + 拿到 3 个登录信息）

### 1.1 怎么选线路不交智商税？
不同宽带走不同线路，晚高峰体验差十倍（完整对比见 [三网线路怎么选](https://cateacc.github.io/posts/three-network-routes/)）：
- **中国电信**：优先选 `CN2 GIA`（晚高峰最稳），普通 `163` 晚上容易丢包；
- **中国联通**：优先选 `9929` 或大口 `4837`；
- **中国移动**：优先选 `CMIN2` 或亚太直连 `CMI`；
- **实用大实话**：香港/日本/新加坡等亚太节点想用得舒服没有便宜货，要稳定大流量直接看**美西（洛杉矶）优化线路**。

长期自用、晚高峰实测最稳的两家主力机房（链接含作者推广返佣，官网同价，介意可自行搜索官网）：
- **[BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)**：首选洛杉矶 `CN2 GIA-E` 套餐，支持支付宝，自带 KiwiVM 面板 30 秒一键重装系统，极其省心。
- **[DMIT](https://www.dmit.io/aff.php?aff=27495)**：美西 `Pro`（三网 CN2 GIA）或 `EB`（9929/CMIN2）与亚太顶级优化线，晚高峰极低抖动。

### 1.2 选什么系统？
购买或重装系统时，统一选 **Debian 12（64 位）**（最干净、最省内存，512MB 以上内存就能跑得很轻松）。

### 1.3 记下这 3 个登录信息
买完在商家后台（比如搬瓦工的 `KiwiVM Control Panel`）找到并记下：
1. **IP 地址**：例如 `104.22.33.44`
2. **SSH 端口**：大多数商家是 `22`，**注意搬瓦工是随机 5 位端口**（比如 `27654`），在 KiwiVM 首页直接写着
3. **root 密码**：开通邮件里或后台一键重置生成的密码

---

## 第 2 步：用电脑自带终端连上服务器（不用装任何 SSH 软件）

Windows 和 Mac 系统自带终端，完全不需要去网上乱下第三方 SSH 软件：

- **Windows 电脑**：同时按键盘 **`Win + R`** -> 输入 **`cmd`** -> 按回车打开黑色命令框。
- **Mac 电脑**：按 **`Command + 空格`** -> 输入 **`终端`** -> 按回车打开。

在黑色窗口里输入下面这条命令（把 `端口` 和 `你的IP` 替换成第 1 步记下的真实数字）：

```bash
ssh -p 端口 root@你的IP
```

> 比如端口是 `22`、IP 是 `104.22.33.44`，就输 `ssh -p 22 root@104.22.33.44` 回车。

### 新手最容易卡住的 3 个正常画面（别慌！）
1. **第一次连弹出 `Are you sure you want to continue connecting (yes/no)?`**
   直接输入 **`yes`** 再按回车。
2. **提示输入 `root@xxx's password:` 时，键盘敲字屏幕完全没反应**
   这是 Linux 的密码隐藏保护（连星号都不显示）。先复制好密码，在 Windows 黑色窗口里**点一下鼠标右键就是粘贴**（Mac 按 `Command + V`），贴完直接按回车！
3. **看到类似 `root@debian:~#` 的提示符**
   恭喜你，已经成功登进海外服务器了！

---

## 第 3 步：粘贴一条命令，全自动安装 Xray

我们提供两条路线，**新手强烈推荐路线 A（最省心、仅占 25MB 内存）**：

### 路线 A：无面板纯原生 JSON 版（推荐，15 秒装完）

复制下面整行命令，在黑色窗口点鼠标右键粘贴，按回车：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/pure.sh)
```

![Xray 纯净版交互菜单](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/xray_pure_menu.png)

出现菜单后：
1. 输入 **`1`** 回车（安装 **VLESS-REALITY**，免域名、免证书、目前直连抗检测最强）；
2. 端口直接按回车默认 `443`（或填你想要的端口）；
3. 伪装域名（SNI）脚本会自动从我们的 [48 站非 CF 优选 SNI 池](https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md) 里测速选延迟最低的，直接回车确认；
4. 脚本会自动顺手帮你开启跨境最稳的 **`BBRv1 + fq`** 加速、封禁出站 **`TCP 25`**（防垃圾邮件投诉封机）；
5. 跑完后屏幕会打印出一条以 **`vless://`** 开头的长链接和二维码。用鼠标左键把整条 `vless://...` 拖选高亮，在 Windows cmd 里**点一下鼠标右键**就复制成功了！

### 路线 B：3x-ui 可视化面板版（适合需要网页多用户管理）

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/setup.sh)
```

![3x-ui 交互菜单](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/xray_menu.png)

> 为了防止面板被全网扫描器爆破，脚本默认把 3x-ui 锁死在 `127.0.0.1`。以后要进网页后台时，在自己电脑新开一个 `cmd` 窗口跑 `ssh -L 20530:127.0.0.1:<面板端口> root@你的IP -N`，然后浏览器访问 `http://127.0.0.1:20530/<面板路径>` 即可安全管理。

---

## 第 4 步：下载客户端并导入节点（全平台手把手）

手里已经复制好刚才那条 `vless://...` 链接了，按你的设备挑对应客户端：

- **Windows 电脑**：
  - 推荐 **[v2rayN](https://github.com/2dust/v2rayN/releases)**（下载带 `With-Core` 的 zip 解压双击运行）。打开软件直接按 **`Ctrl + V`** 导入节点 -> 选中节点按 **回车** 设为活动 -> 底部开关打开 **「自动配置系统代理」**，路由选 **「绕过大陆」**（如果用终端或防 WebRTC 泄露，把底部的 **「Tun 模式」** 也打开）。
  - 也可用 **[FlClash](https://github.com/chen08209/FlClash/releases)**。
- **macOS 电脑**：
  - 推荐 **[FlClash](https://github.com/chen08209/FlClash/releases)** 或 **[Clash Party](https://github.com/mihomo-party-org/clash-party/releases)**。导入后选择 **Rule（规则模式）+ 开启 TUN**，并在设置里打开 **「统一延迟」**（否则测速数字会虚高）。
- **Android 手机**：
  - 推荐 **[v2rayNG](https://github.com/2dust/v2rayNG/releases)** 或 **FlClash**（点右上角 `+` -> 从剪贴板导入 -> 点右下角启动按钮）。
- **iPhone / iPad**：
  - 使用美区 Apple ID 下载 **Shadowrocket（小火箭）**，打开点右上角扫描屏幕二维码或点 `+` 粘贴导入。
  - **小火箭测速必看**：自建直连节点，去小火箭 `设置 -> 延迟测试方法` 选 **TCP**（中转节点才选 Connect，详见 [节点测速与延迟真相](https://cateacc.github.io/posts/latency-and-speedtest/)）。

---

## 第 5 步：用对姿势 + 10 秒防泄露验收（小白变老手）

1. **日常永远开 Rule（规则模式），别开 Global（全局）**：开全局会让淘宝、微信、抖音绕去海外变慢，还容易触发支付宝/网银风控（原理见 [代理模式与 TUN 指南](https://cateacc.github.io/posts/proxy-modes-and-tun/) 和 [为什么开代理后国内 App 变慢](https://cateacc.github.io/posts/dns-split-and-leak/)）。
2. **别盯着 150ms 的美国延迟焦虑**：看 4K 视频靠的是带宽和不丢包，200ms 才 0.2 秒（还没眨眼慢），直接打开 YouTube 播一个 4K 视频看进度条拉得快不快最准。
3. **10 秒自检防泄露**：打开 **[CatEacc 100 分网络防泄漏在线自检](https://cateacc.github.io/check.html)**，确认出口 IP、DNS、WebRTC 和时区没有穿帮。
4. **要用 Claude / ChatGPT / TikTok 防封**：务必配合 70KB 免安装的 **[ZeroLeak 隔离工作台](https://github.com/CatEacc/ZeroLeak)**，出口换成真双 ISP 住宅落地（详见 [挑真家宽 6 条硬规则](https://cateacc.github.io/posts/residential-isp-check/) 与 [`/24` 连坐送中避坑](https://cateacc.github.io/posts/ip-send-to-china-and-socks5-trap/)），或直接用 [LooriHost 原生双 ISP 家宽](https://cateacc.github.io/residential.html)。

---

## 第 6 步：连不上 / 很卡？对照这里 30 秒解决

| 遇到的现象 | 真实原因与 1 步解法 |
| --- | --- |
| 刚装完完全连不上 | 1）甲骨文/AWS/阿里云等后台**安全组防火墙**没放行端口；2）打开 `https://tcp.ping.pe/` 测 `IP:端口`，海外绿国内红说明端口被拦，重跑脚本换个端口。 |
| 报错 `received real certificate` | 旧版客户端内核太旧，或 `minClientVer` 未设 `"1.0.0"`；先更新 v2rayN / 小火箭到最新版。 |
| Telegram 图片发不出、一直转圈 | 群和频道太多把流量堵死了：手机去 `设置 -> 数据和存储 -> 自动下载媒体` 关掉群组/频道自动下载（电脑在 `设置 -> 高级`）。 |
| 千兆宽带挂路由器只跑一两百兆 | 家用路由器低频 CPU 扛不住实时加密算力，改回电脑/手机本机跑代理，或换带 AES-NI 的软路由（详见 [QoS 与路由器瓶颈排障](https://cateacc.github.io/posts/qos-router-and-tg-troubleshoot/)）。 |
| 需要套 Cloudflare CDN 救活被墙 IP | 查看进阶页：[Cloudflare优选与实战排障手册](https://github.com/CatEacc/vps-xray-runbook/wiki/Cloudflare%E4%BC%98%E9%80%89%E4%B8%8E%E5%AE%9E%E6%88%98%E6%8E%92%E9%9A%9C%E6%89%8B%E5%86%8C)。 |
