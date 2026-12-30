---
title: "Xray & 3x-ui 一键搭建图文教程"
date: 2026-12-17T15:20:00+08:00
categories: ["折腾实战"]
tags: ["代理搭建"]
description: "零基础纯小白逐屏实拍 Xray 一键搭建教程：含 SSH 登录防坑、脚本交互、v2rayN/v2rayNG 下载红框指引、四端防漏分流规则 3 连拍与 3x-ui 面板 6 连拍。"
aliases: ["/posts/xray-script/"]
tagline: "从买鸡、SSH 登录到四端防漏分流与 3x-ui 面板，零基础逐屏实拍搭建。"
cover: "/cover-scripts.png"
---

**先用 3 句大白话看懂我们在干嘛（不用记任何英文术语）：**
1. **买 VPS** = 租一台放在海外、24 小时不关机的云电脑；
2. **跑一键脚本** = 在你电脑上远程登录这台云电脑，粘贴一行命令按 3 下键，脚本 15~30 秒自动装好加速、防封防护与上网节点；
3. **扫码 / 粘链接** = 把云电脑吐出来的“专属二维码”扫进手机或电脑软件，打开开关就能上网。

> **只想省心用 Claude / ChatGPT / TikTok、不想自己租云电脑维护？**
> 普通机房云电脑容易触发 AI 平台风控，可以直接用我们自营的 **[LooriHost 原生双 ISP 住宅家宽](https://cateacc.github.io/residential.html)**（美国 AT&T / Verizon & 台湾 HiNet + DMIT CN2 GIA 双线主备，开箱即用，实测与报价直接私信 Telegram 客服 [@yuanshenSHBot](https://t.me/yuanshenSHBot)）。

想自己动手拥有一台专属节点？**完全不用懂 Linux，按下面步骤照着红框截图一步步点就行。**

---

## 开始前：租一台海外云电脑，抄下 3 个数字

新手直接买 **[BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)**（支持支付宝，晚高峰稳，后台 30 秒一键装系统；预算充足或需要美西/亚太优化线路也可看 **[DMIT](https://www.dmit.io/aff.php?aff=27495)**，链接含推广返佣、官网同价）。

1. 买完后登录商家后台（搬瓦工点右上角 `Client Area -> Services -> My Services -> KiwiVM Control Panel`）；
2. 系统推荐 **Debian 12（64 位）** 或 Ubuntu 22.04/24.04（搬瓦工在左侧 `Install new OS` 选 `debian-12-x86_64`，30 秒装完）；
3. 去后台或开通邮件里抄下这 **3 个信息** 放到记事本里：
   - **VPS 公网 IP**（例如 `104.22.33.44`）
   - **SSH 端口**（大多数商家是 `22`，搬瓦工通常是 5 位数字如 `27654`）
   - **root 密码**（管理员密码）

---

## 第 0 步：在自己电脑连上 VPS（SSH 登录）

**零基础最稳方式（推荐，不会踩盲打密码的坑）：**
直接下载图形化 SSH 工具 **Termius**（`https://termius.com/`）或 **FinalShell**，点「新建主机 / SSH 连接」，把抄下来的 IP、端口、用户名 `root` 和密码填进输入框点连接即可。

**不想装软件（用电脑自带黑框）：**
- **Windows**：按 `Win + X` -> 点「终端」或「Windows PowerShell」（或按 `Win + R` 输 `cmd` 回车）；
- **Mac**：按 `Command + 空格` 输「终端」回车。

输入下面这行并回车（把 `端口` 和 `你的IP` 换成刚才抄的数字；如果端口就是 `22`，可以省掉 `-p 22`）：

```bash
ssh -p 端口 root@你的IP
```

**新手最常卡住的 3 个瞬间（看到都正常，别慌）：**
1. **首次连接问 `(yes/no)?`**：完整敲 `yes` 按回车。
2. **输入 `password:` 时屏幕没反应（不是键盘坏了）**：系统故意隐藏密码，既不显示 `*` 号光标也不会动。先复制邮件里的密码（别多带空格），在 Windows 黑框里**只点一次鼠标右键粘贴**（Mac 按 `Command + V`）后直接按回车。千万别以为没粘进去连点两次右键，输错多次会触发防爆破把自己家里 IP 暂时拦住。
3. **看到左边变成 `root@xxx:~#`**，说明已经成功登进云电脑了！
4. **如果报 `Connection timed out` 超时**：先断开 Wi-Fi 改连手机 4G/5G 热点换个公网 IP 再试；去 `https://tcp.ping.pe/` 测 `你的IP:端口`（海外绿国内红说明 IP 被墙，先挂代理连）；终极兜底是进商家后台点 **VNC / HTML5 Console** 网页控制台直连。

---

## 第 1 步：粘贴 1 行一键命令，按 3 下键全自动建好节点

连上 VPS 看到 `root@xxx:~#` 后，选一条适合你的模式粘贴回车（脚本已自带原厂 BBR + fq、小内存防 OOM、默认封禁出站 TCP 25 与 48 站优选 SNI，**不需要再去装任何其他 BBR 脚本**）：

- **想要可视化网页后台管理多用户/看流量（3x-ui 面板版，下方实拍以此为例）**：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/setup.sh)
```

- **追求极简省内存、不要面板（纯 JSON 版，仅占 ~25MB 内存）**：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/pure.sh)
```

**重要选型提醒（先看自己的 VPS 线路再按键）：**
- **回国优化线路机**（搬瓦工 CN2 GIA / DMIT / 9929 / CMIN2）：直接选模式 **`[1]` VLESS + REALITY**，直连延迟最低、跑满带宽；
- **无回国优化的普通廉价机**（如 RackNerd 等美西普通线）或 **IP 已墙**：晚高峰直连 REALITY 容易丢包，直接选模式 **`[2]` Cloudflare CDN 优选**（自带 4 段企业优选入口）或模式 **`[3]` Hysteria 2**。

**新手照着按 3 下键就行：**
1. 主菜单输入 **`1`** 回车（选 VLESS + REALITY，不用买域名）；
2. 协议形态输入 **`2`** 回车（选 VLESS + raw + REALITY + Vision，全端客户端通吃）；
3. 后面的「监听端口」「优选 SNI」「是否中转海外家宽」**全部直接按回车走默认**即可，脚本会自动并发测速挑出最快伪装域名。

![实机运行 setup.sh 交互选择截图](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/real_shot1_interactive.png)

等待约 30 秒 ~ 1 分钟，屏幕上会依次输出面板信息、节点链接和终端二维码：

![实机部署完成与 3x-ui SSH 隧道指引截图](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/real_shot2_complete.png)

![实机终端打印可直接扫码的二维码截图](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/real_shot3_qr.png)

> **立刻截图保存面板密码**：如果用的是 `setup.sh` 面板版，立刻把屏幕打印出来的面板用户名和随机密码存到备忘录（为防泄露，脚本不把明文密码写入硬盘）。

---

## 第 2 步：下载正版客户端 + 扫码/粘链接直接上网

请只从下面官方地址下载，切勿百度搜索以防下到盗版木马：

### 1. Windows 电脑（推荐 `v2rayN`）
1. 打开 [v2rayN 官方 Releases](https://github.com/2dust/v2rayN/releases) -> 展开底部 `Assets`，照红框选 **`v2rayN-windows-64.zip`**（或 `v2rayN-windows-64-With-Core.zip`，自带内核与运行环境），下载并完整解压 -> 双击 `v2rayN.exe`；
2. 复制终端里的 `vless://...` 链接 -> 点一下 v2rayN 窗口按 **`Ctrl + V`** -> 选中刚出现的节点按 **回车** 设为活动服务器；
3. 最底下一栏把「系统代理」改为 **「自动配置系统代理」**（如果桌面软件/命令行也要走代理，顺手开启底部 **「启用 Tun」**）。

![v2rayN 官方下载版本红框指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_dl_v2rayn.png)

### 2. Android 安卓（推荐 `v2rayNG`）
1. 打开 [v2rayNG 官方 Releases](https://github.com/2dust/v2rayNG/releases) -> 展开 `Assets`，绝大多数手机选 **`v2rayNG_x.x.x_arm64-v8a.apk`**（老机型装不上再选 `universal.apk`）；
2. 点右上角 **`+`** -> **扫描二维码**（直接扫第 1 步电脑屏幕上的二维码，或选「从剪贴板导入」）-> 点一下新节点选中 -> 点右下角「V」按钮启动。

![v2rayNG 官方下载版本红框指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/guide_dl_v2rayng.png)

### 3. iPhone / iPad（推荐 `Shadowrocket` 小火箭）
1. App Store 登录外区 Apple ID 下载正版 Shadowrocket（务必更新到最新版本，老版本不兼容 Xray 新版后量子握手）；
2. 点左上角 **扫一扫** 扫屏幕二维码 -> 选中节点 -> 打开顶部连接开关 -> 确认「全局路由」选 **「配置」**。

### 4. macOS 苹果电脑（推荐 `v2rayN` 或 `FlClash`）
- `v2rayN`：在上方官方 Releases 下载（M 芯片选 `v2rayN-macos-arm64.dmg`，Intel 选 `v2rayN-macos-64.dmg`）；
  > **Mac 开 Tun 弹窗提示**：打开底部「启用 Tun」如果弹出「系统的 sudo 密码」，不是新设密码，直接输入你 Mac 电脑的开机解锁密码点确定（只用浏览器也可点取消并关掉 Tun，只开「自动配置系统代理」）。
- `FlClash`：去 [FlClash 官方 Releases](https://github.com/chen08209/FlClash/releases) 下载对应芯片安装包，导入后保持 **Rule（规则模式）+ TUN**，并在设置里打开 **「统一延迟」**。
- 习惯 Clash / Mihomo 系客户端的用户，完整零泄露防漏模板见 [`CatEacc/vps-clash-runbook`](https://github.com/CatEacc/vps-clash-runbook)。

---

## 第 2.5 步（强烈推荐）：一键导入 AI & 跨境防漏分流规则

装完节点后，强烈建议顺手导入我们的四端防漏分流规则（国内直连不卡淘宝微信、自动拦截 UDP 443 QUIC 与 WebRTC 泄露、锁死 Claude / ChatGPT / 海外社媒绝不回退国内直连）：

### v2rayN（Windows / Mac）照这 3 张红框图点
进 **`设置 -> 路由设置 -> 添加`**，填好别名、域名解析策略选 **`IPIfNonMatch`**，粘贴下方链接点顶部 **「从订阅 Url 中导入规则」**：

```text
https://raw.githubusercontent.com/CatEacc/vps-ip-check/main/rules/v2rayn_ai_antileak.json
```

![v2rayN 防漏规则导入（1/3）：填别名、选 IPIfNonMatch、粘贴 JSON 链接、点顶部从订阅 Url 中导入](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/v2rayn_rule_01_fill.png)

![v2rayN 防漏规则导入（2/3）：弹窗提示追加或替换时，新建空规则集直接点「确定」](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/v2rayn_rule_02_confirm.png)

![v2rayN 防漏规则导入（3/3）：确认下方出现 AI 防漏与国内直连规则，点右下角「确定」保存，最后在主界面底部切换为该规则集](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/v2rayn_rule_03_save.png)

> **切完防漏规则连不上就地排查**：
> - **Mac 版日志报 `failed to open geoip.dat`**：先把底部临时切回「V4-全局」连上网 -> 点顶部「检查更新」-> 勾选 `GeoFiles` 点右下角 **「检查更新」**（别只点「仅检查」）-> 下完切回防漏规则点「重启服务」；
> - **Chrome 报 `ERR_QUIC_PROTOCOL_ERROR`**：地址栏输 `chrome://flags/#enable-quic`，把第一项改为 `Disabled` 重启浏览器。

### v2rayNG（Android 安卓）
安卓版没有「从 URL 导入规则」按钮：用手机浏览器打开上面那条 `.json` 链接 -> 全选复制全部内容 -> 打开 v2rayNG -> 左上角 `≡` -> 路由设置 -> 右上角 `⋮` -> 点 **「从剪贴板导入规则」**（域名解析策略选 `IPIfNonMatch`）。

### Shadowrocket（小火箭）
进底部 **`配置`** -> 右上角 **`+`** 粘贴下方链接下载 -> 点一下选「使用配置」-> 回首页确认「全局路由」为 **`配置`**：

```text
https://raw.githubusercontent.com/CatEacc/vps-ip-check/main/rules/shadowrocket_ai_antileak.conf
```

> 更多客户端与 Clash/Mihomo 规则见：[四端完整导入指南](https://github.com/CatEacc/vps-ip-check/blob/main/docs/CLIENT_GUIDE.md)。

---

## 第 3 步：如何安全打开 3x-ui 面板 & 逐屏实拍操作指南

为防止面板被全网扫描器爆破，脚本已将 3x-ui 面板锁死在 `127.0.0.1`（仅本机可访），**不能**直接用 `VPS_IP:端口` 打开。

正确打开方式（左右两步）：
1. **本地电脑新开一个黑框终端**：粘贴安装完成后脚本给你的那行 `ssh -L ...` 隧道命令，输入 VPS root 密码回车登录。登录成功后**不要关这个黑框**，最小化放一边就行；
2. **电脑浏览器**：打开脚本给的 `https://127.0.0.1:端口/随机路径/`；如果提示「您的连接不是私密连接」，这是本地自签证书的正常现象，点左下角 **「高级」 -> 「继续前往 127.0.0.1」** 即可。

以下是 3x-ui 简体中文界面 6 张逐屏实拍（照红框点，零门槛上手）：

### 3.1 登录面板（右上角可一键切简体中文）
![3x-ui 登录页实拍指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/xui_01_login.png)

### 3.2 系统状态首页（一眼看 Xray 绿灯是否正常）
![3x-ui 系统状态首页实拍指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/xui_02_dashboard.png)

### 3.3 查看入站列表（切勿随便复制整条入站改端口）
![3x-ui 入站列表实拍指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/xui_03_inbounds.png)

### 3.4 查看节点二维码 / 一键复制链接
![3x-ui 客户端二维码与复制链接实拍指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/xui_04_qrcode.png)

### 3.5 自己更换 REALITY 伪装域名（SNI）
在「入站列表」点铅笔编辑 -> 顶部切到「安全」标签 -> 把「目标」改成 `新域名:443`、「SNI」同步改成同一个域名 -> 点保存，最后客户端同步改一下 `sni` 即可（健康非 CF 域名见 [48 站实时看板](https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md)）：

![3x-ui 编辑入站修改 REALITY SNI 实拍指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/xui_05_edit_sni.png)

### 3.6 同端口给朋友新增子账号（支持限流量 / 限设备数 / 到期时间）
点左侧「客户端」-> 左上角蓝色 `+` 号 -> 填好邮箱标识、流量上限、IP 限制和过期时间点「创建」即可（**千万不要复制整个入站去改端口**，同一端口本来就能挂几十个用户）：

![3x-ui 添加客户端限流限设备实拍指引](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/images/xui_06_add_client.png)

> **忘了 3x-ui 面板地址或密码？** SSH 连上 VPS 重新跑一遍 `setup.sh` 选模式 **`[6]`**（只读导出，零改动），屏幕上会直接显示用户名和一键重置密码命令。

---

## 第 4 步：小白高频报错 1 分钟对照表

| 遇到什么现象 | 真实原因 | 一步到位怎么修 |
| :--- | :--- | :--- |
| SSH 连不上，报 `Connection timed out` | IP 被墙 / 密码输错多次触发 fail2ban 误封家里 IP / 梯子套娃 | 先关电脑代理或切手机 4G/5G 热点连；进 VPS（或商家 VNC）跑 `fail2ban-client unban --all` 一键解封 |
| 廉价机直连 REALITY 晚高峰巨卡 | 机房本身没回国优化线路，不是脚本问题 | 改跑脚本选模式 `[2]` Cloudflare CDN 优选 或 `[3]` Hysteria 2（图文见下方排障手册） |
| 小火箭能 Ping 通但所有网页打不开 | 延迟测试只是 TCPing；老版小火箭不兼容 Xray 新版后量子握手 | 升级小火箭到 App Store 最新版；全局路由选「配置」；节点指纹改 `chrome` 或 `safari` |
| Clash / Mihomo 报 `REALITY authentication failed` | Mihomo 默认未开启后量子握手 | 升级 Mihomo 内核并在节点 `reality-opts` 下加 `support-x25519mlkem768: true` |
| 节点测速全超时 | 云厂商后台安全组没放行 443（或自定义端口） | 去 AWS / 甲骨文 / 阿里云后台安全组放行对应 TCP 端口，用 `tcp.ping.pe` 复测 |
| 手机流量能用，家里移动宽带点不开谷歌结果 | 宽带 IPv6 丢包或客户端规则没配好 | 在代理软件设置里关闭 IPv6，并按第 2.5 步导入防漏分流规则 |
| 淘宝、微信、抖音变慢 | 误开了「全局模式（Global）」 | 立刻切回「规则模式（Rule / 绕过大陆）」 |
| 只装了 Hy2，3x-ui 面板里看不到节点 | 正常现象！Hy2 走独立官方服务端不归 3x-ui 管 | 想在 3x-ui 里加节点再跑脚本选 `[1]` 或 `[2]` 即可，与 Hy2 共存不冲突 |

---

## 延伸阅读与进阶实拍手册

- **IP 被墙救砖（Cloudflare 小黄云优选 4 连拍）& 自有域名偷自己（2 连拍）& 一线深度排障**：[Cloudflare 优选与实战排障手册](https://github.com/CatEacc/vps-xray-runbook/wiki/Cloudflare%E4%BC%98%E9%80%89%E4%B8%8E%E5%AE%9E%E6%88%98%E6%8E%92%E9%9A%9C%E6%89%8B%E5%86%8C)
- **用 Claude / ChatGPT / TikTok 防封与物理断网锁沙箱**：[ZeroLeak 与双容器零泄露教程](https://github.com/CatEacc/ZeroLeak/wiki/Claude%E4%B8%8EChatGPT%E9%98%B2%E5%B0%81%E9%9B%B6%E6%B3%84%E9%9C%B2%E6%95%99%E7%A8%8B) · [100 分在线防漏自检](https://cateacc.github.io/check.html)
- **避坑科普专栏**：[三网线路怎么选](https://cateacc.github.io/posts/three-network-routes/) · [挑真家宽 6 条硬规则](https://cateacc.github.io/posts/residential-isp-check/) · [`/24` 连坐送中与 SOCKS5 避坑](https://cateacc.github.io/posts/ip-send-to-china-and-socks5-trap/)
