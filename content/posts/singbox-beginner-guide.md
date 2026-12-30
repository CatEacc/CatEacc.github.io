---
title: "sing-box 256M 小鸡一键搭建教程"
date: 2026-12-11T19:05:00+08:00
categories: ["折腾实战"]
tags: ["代理搭建"]
description: "零基础纯小白逐屏实拍 256M 小鸡 sing-box 一键搭建教程：仅占 20MB 内存，含客户端下载红框指引、REALITY + Hy2 端口跳跃与四端防漏分流规则 3 连拍。"
aliases: ["/posts/singbox-script/"]
tagline: "256M 极小内存 VPS 一键跑稳 sing-box，常驻仅 20MB 含 Hy2 端口跳跃。"
cover: "/covers/autumn.jpg"
---

**先用 3 句大白话看懂我们在干嘛（不用记任何英文术语）：**
1. **买 VPS** = 租一台放在海外的 24 小时云电脑（哪怕只有 256MB 极小内存，这套方案也只占 ~20MB，稳跑不卡死）；
2. **跑一键脚本** = 在你电脑上远程登上去，粘贴一行命令，15 秒自动装好上网服务；
3. **扫二维码 / 粘链接** = 把黑框吐出来的二维码扫进手机或电脑软件，打开开关就能上网。

> **只想省心用 Claude / ChatGPT / TikTok、不想自己折腾云电脑？**
> 普通机房云电脑容易触发 AI 平台风控，可以直接用我们自营的 **[LooriHost 原生双 ISP 住宅家宽](https://cateacc.github.io/residential.html)**（美国 AT&T / Verizon & 台湾 HiNet + DMIT CN2 GIA 双线主备，开箱即用，实测与报价直接私信 Telegram 客服 [@yuanshenSHBot](https://t.me/yuanshenSHBot)）。

想自己动手用小内存云电脑搭一台抗丢包节点？**照着下面 4 步和红框实拍图闭眼操作就行。**

---

## 第 1 步：租一台海外云电脑，抄下 3 个数字

稳定主力推荐 **[BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)**（支持支付宝，后台 30 秒装系统）或 **[DMIT](https://www.dmit.io/aff.php?aff=27495)**（美西/亚太晚高峰极稳，链接含推广返佣、官网同价）。如果你手里已经有 256MB / 512MB 便宜小鸡，直接用就行。

1. 后台装系统时选 **Debian 12（64 位）**（最省内存）；
2. 在商家后台（搬瓦工在 `Client Area -> Services -> My Services -> KiwiVM Control Panel`）记下这 **3 个数字** 放到记事本里：
   - **IP 地址**（例如 `104.22.33.44`）
   - **SSH 端口**（大多数商家是 `22`，搬瓦工是 5 位数字）
   - **root 密码**

---

## 第 2 步：在自己电脑连上云电脑（SSH 登录）

**零基础最稳方式（推荐，不会踩盲打密码的坑）：**
下载图形化 SSH 工具 **Termius**（`https://termius.com/`）或 **FinalShell**，新建连接填好 IP、端口、用户名 `root` 和密码点连接即可。

**不想装软件（用电脑自带黑框）：**
- **Windows**：按 `Win + X` -> 点「终端」或「Windows PowerShell」（或 `Win + R` 输 `cmd` 回车）；
- **Mac**：按 `Command + 空格` 输「终端」回车。

输入下面这行并回车（替换成自己的端口和 IP，如果端口是 `22` 可省掉 `-p 22`）：

```bash
ssh -p 端口 root@你的IP
```

**新手最常卡住的 3 个瞬间（看到都正常）：**
1. 弹出 `(yes/no)?` -> 完整敲 **`yes`** 回车；
2. 弹出 `password:` 时**屏幕不会显示任何星号**（不是键盘坏了）。先复制好密码，在 Windows 黑框里**只点一次鼠标右键粘贴**（Mac 按 `Command + V`）后直接回车；
3. 看到左边出现 **`root@xxx:~#`** 就登进来了。如果报 `Connection timed out`，先切手机 4G/5G 热点试连，或进商家后台点 **VNC / HTML5 Console** 网页控制台直连。

---

## 第 3 步：粘贴这一句话，15 秒自动装完

复制下面整行命令，在黑框里点鼠标右键粘贴，按回车：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/singbox.sh)
```

![sing-box 交互菜单实拍](https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/docs/singbox_menu.png)

出现菜单后：
1. **回国优化线路机**（搬瓦工 / DMIT / 9929 / CMIN2）：日常最稳选 **模式 `[1]` VLESS-REALITY**，后面端口与自动测速 SNI 一路回车用默认即可；
2. **普通廉价机 / 晚高峰丢包严重**：再跑一次脚本加装 **模式 `[3]` Hysteria 2**（脚本会自动配好 `20000-50000` 端口跳跃与火蜥蜴混淆），或者选 **模式 `[2]` Cloudflare CDN 优选**，多协议同机共存互为备份；
3. 跑完后黑框会直接打印出**终端二维码**和节点链接：手机直接扫屏幕上二维码，电脑鼠标左键拖选链接后点右键复制。

---

## 第 4 步：下载正版客户端 + 导入防漏分流规则

请只从下面官方地址下载，切勿百度搜索以防下到盗版木马：

### 1. Windows 电脑（推荐 `v2rayN`）
打开 [v2rayN 官方 Releases](https://github.com/2dust/v2rayN/releases) -> 展开 `Assets`，照红框下 **`v2rayN-windows-64.zip`**（或 `v2rayN-windows-64-With-Core.zip`）解压双击 `v2rayN.exe` -> 按 **`Ctrl + V`** 导入节点 -> 选中节点按回车 -> 底部开「自动配置系统代理」+「启用 Tun」。

![v2rayN 官方下载版本红框指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_dl_v2rayn.png)

### 2. Android 手机（推荐 `v2rayNG`）
打开 [v2rayNG 官方 Releases](https://github.com/2dust/v2rayNG/releases) -> 展开 `Assets`，选 **`v2rayNG_x.x.x_arm64-v8a.apk`** 安装 -> 点右上角 `+` 扫描二维码 -> 点右下角启动。

![v2rayNG 官方下载版本红框指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_dl_v2rayng.png)

### 3. Mac 电脑（推荐 `FlClash`）& iPhone / iPad（推荐 `Shadowrocket`）
- **Mac (`FlClash`)**：去 [FlClash 下载页](https://github.com/chen08209/FlClash/releases) 下对应安装包（M 芯片 `arm64.dmg` / Intel `amd64.dmg`）-> 导入后保持 **Rule 规则模式 + 开启 TUN**，并在设置里打开 **「统一延迟」**；
- **iPhone / iPad (`Shadowrocket`)**：用外区 Apple ID 在 App Store 更新到最新版 -> 左上角扫一扫直接扫屏幕二维码 -> 确认「全局路由」选 **「配置」**。

### 4. （强烈推荐）一键导入防漏分流规则（照 3 张红框图点）
国内直连不卡淘宝微信、自动拦截 QUIC/WebRTC 泄露、锁死 Claude / ChatGPT 绝不回退国内直连：
- **v2rayN**：进 `设置 -> 路由设置 -> 添加` -> 域名解析策略选 `IPIfNonMatch` -> 粘贴下方链接点「从订阅 Url 中导入规则」：

```text
https://raw.githubusercontent.com/CatEacc/vps-ip-check/main/rules/v2rayn_ai_antileak.json
```

![v2rayN 防漏规则导入（1/3）：填别名、选 IPIfNonMatch、粘贴 JSON 链接、点顶部从订阅 Url 中导入](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/v2rayn_rule_01_fill.png)

![v2rayN 防漏规则导入（2/3）：弹窗提示追加或替换时，新建空规则集直接点「确定」](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/v2rayn_rule_02_confirm.png)

![v2rayN 防漏规则导入（3/3）：确认下方出现 AI 防漏与国内直连规则，点右下角「确定」保存，最后在主界面底部切换为该规则集](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/v2rayn_rule_03_save.png)

- **Shadowrocket（小火箭）**：底部 `配置` -> `+` 粘贴 `https://raw.githubusercontent.com/CatEacc/vps-ip-check/main/rules/shadowrocket_ai_antileak.conf` 下载并选用。

---

## 第 5 步：常见问题 30 秒自查

- **完全连不上**：检查甲骨文 / AWS / 阿里云等云厂商后台「安全组防火墙」是否放行了你的 TCP 端口和 Hy2 UDP 端口段（默认 `20000-50000`）；用 `https://tcp.ping.pe/` 测 `IP:端口` 确认端口未被墙。
- **Hysteria 2 延迟正常但频繁断流**：部分省份宽带或校园网对海外 UDP 做定向限速/干扰，**直接切回同机部署的 VLESS-REALITY** 即可。
- **不要乱填 Hy2 带宽**：手动改客户端带宽时按家里真实物理宽带填写，乱填 `1000Mbps` 会打满家用路由器缓冲反而更卡。
- **国内 App 变慢 / Telegram 转圈**：确保客户端开的是 **Rule（规则模式）** 而非全局；TG 设置里关掉群组/频道「自动下载媒体」（详见 [QoS 与排障指南](https://cateacc.github.io/posts/qos-router-and-tg-troubleshoot/)）。
- **底层细节**：脚本默认开启跨境高丢包实测吞吐更高的 **`BBRv1 + fq`**（不盲目换保守的 BBRv3）、双层封禁出站 **`TCP 25`** 防发信封机，并原生适配 `sing-box v1.14+` 零弃用语法。

延伸阅读：[Hysteria 2 深度拆解](https://cateacc.github.io/posts/hysteria2-deep-dive/) · [三网线路怎么选](https://cateacc.github.io/posts/three-network-routes/) · [100 分网络防泄漏在线自检](https://cateacc.github.io/check.html) · [ZeroLeak 70KB 防封工作台](https://github.com/CatEacc/ZeroLeak) · [挑真家宽 6 条硬规则](https://cateacc.github.io/posts/residential-isp-check/)
