---
title: "ZeroLeak 防封隔离沙箱图文教程"
date: 2026-12-24T12:25:00+08:00
categories: ["折腾实战"]
tags: ["AI防封", "安全隔离"]
tagline: "一行命令跑通三档防封隔离，从单文件 EXE 到全能桌面。"
description: "手把手从一行 PowerShell 总控菜单开始，实拍模式 A 轻量单文件 EXE（一键同步时区）、模式 B Docker 轻量纯浏览器物理断网锁，以及模式 C 全能 Linux 桌面（官方 Chrome + 官方 Claude Desktop + Claude Code）。"
cover: "/covers/posts/claude-docker-sandbox-guide.jpg"
---

> 本地沙箱负责 0 泄露与不串号，但如果出口 IP 本身是机房段仍可能被风控。需要原生双 ISP 静态住宅出口可看 [LooriHost 双 ISP 家宽](/residential.html)（美国 ATT / Verizon & 台湾 HiNet，私信 [`@yuanshenSHBot`](https://t.me/yuanshenSHBot)）。

很多人用 Claude、ChatGPT 或 Codex 莫名其妙被封，排查下来往往卡在两个地方：浏览器共用主号 Cookie 串号，或者电脑休眠唤醒、代理软件抽风那一两秒，后台请求直接顺着国内宽带裸奔出去了。

开源项目 [CatEacc/ZeroLeak](https://github.com/CatEacc/ZeroLeak) 现在把轻量版和硬核版都收进了一个统一的一键总控菜单里，不用自己 `git clone`，也不用自己找官网装 Docker 或手动翻控制面板改时区。

---

## 先选模式：模式 A、B、C 怎么选？

- **模式 A（`v1.1.5` · ~116KB 单文件 `ZeroLeak.exe`）**：适合日常多号、不想装 Docker 的人。打开后跑完 6 项体检（双库家宽验真 + `claude.ai/cdn-cgi/trace` 实见 IP 比对 + 一键同步出口时区），直接拉起独立 Profile 原生 Chrome 或带 HTTP 代理的 `Claude Code` 终端。
- **模式 B（Docker 轻量纯浏览器 · 端口 `3000`）**：适合 Claude Max 主号或高价值网页端账号。内置 `Xray-core` 和 `iptables OUTPUT DROP` 规则，把 Docker 内置 DNS `127.0.0.11` 一并封死，代理就算当场崩溃也 0 字节回退直连，镜像约 1 GB、内存占用轻。
- **模式 C（Docker 全能 Linux 桌面 · 端口 `3001`）**：适合既要物理断网锁，又要在里面跑官方 Linux 版 Claude Desktop 和 Claude Code 写代码的重度用户。复用同一套 `proxy-gate` 物理断网锁，独立挂载 `workspace` 目录，镜像约 5~6 GB，**建议 16 GB 内存以上的电脑使用**。

---

## 第 1 步：一行命令打开一键总控菜单

打开 Windows PowerShell（不用管理员），粘贴下面这一行回车：

```powershell
irm https://raw.githubusercontent.com/CatEacc/ZeroLeak/main/install.ps1 | iex
```

macOS / Linux 打开终端跑这一行：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/ZeroLeak/main/install.sh)
```

回车后会直接弹出 6 段渐变水印的总控菜单，模式 A/B 启动、5 项验收、升级浏览器内核、多开以及系统时区切换全在里面：

![ZeroLeak 一键总控菜单实拍](/images/zeroleak/01_menu.png)

---

## 第 2 步：模式 A 实操（轻量单文件 EXE + 一键同步时区）

在总控菜单里输入 `1` 回车，脚本会自动把最新版的 `ZeroLeak.exe` 下载到桌面并启动（如果以后出新版本，再按一次 `1` 会自动关掉旧进程并覆盖更新）。

打开后的工作台如下：

![ZeroLeak 模式 A 工作台界面实拍](/images/zeroleak/02_mode_a_ui.jpg)

1. 点右上角 **新建环境**（或直接用默认的 `Claude 主号`），代理地址填你本地代理客户端的监听端口（例如 `socks5://127.0.0.1:10808`）。
2. 点右上角 **6 项一键体检**。

Windows 版 Chrome 会忽略 `TZ` 环境变量，始终读取操作系统时区。如果你的节点在美西而电脑还是北京时间，「时区一致性核验」卡片会亮起提醒，并直接给出 **一键同步出口时区** 按钮：

![6 项体检与一键同步出口时区按钮实拍](/images/zeroleak/03_mode_a_tz_warn.jpg)

直接点 **一键同步出口时区**（弹一次 UAC 点「是」），脚本会通过白名单映射调用系统 `tzutil.exe` 切好时区并自动重新体检。不到两秒，时区核验变绿，右下角体检时间也会切为洛杉矶当地时间：

![一键同步出口时区后全部变绿实拍](/images/zeroleak/04_mode_a_tz_pass.jpg)

确认无误后，点下方 **启动隔离浏览器** 即可进入独立 Profile 窗口，或者点 **打开 AI CLI 终端** 跑 `Claude Code` / `Codex CLI`（已自动切 HTTP 代理并注入 `NODE_USE_ENV_PROXY=1`，防止 SOCKS5 下静默直连）。用完随时点底部 **恢复北京时间** 就能把电脑时间切回国内。

---

## 第 3 步：模式 B 实操（Docker 双容器物理断网锁）

如果你想给主号上物理级断网锁，回到总控菜单输入 `2` 回车。脚本会自动把最新 Docker 沙箱文件拉到 `%USERPROFILE%\ZeroLeak\claude-sandbox`（无需装 Git），并且自动处理下面三件新手最容易卡住的事：

- 电脑没装 Docker Desktop：提示回车后自动调用 `winget` 或官方安装包安装到 `D:\Docker`（不占 C 盘）。
- Windows 没开虚拟机平台（WSL2）：自动检测 `vmcompute` 服务，提示回车一键开启，按提示重启一次电脑即可。
- 装了 Docker 但没打开：自动帮你拉起 Docker Desktop 并轮询等待引擎就绪，就绪后直接进入配置向导。

在向导里直接回车选模式 `1`，粘贴一条 `vless://` 节点链接，本地端口回车默认 `3000`，时区回车默认 `America/Los_Angeles`（也支持选模式 `2` 复用宿主机代理端口）。等几十秒构建完镜像，看到 `proxy-gate` 显示 `Healthy`、`claude-box` 显示 `Started` 就启动成功了：

![Docker 双容器物理断网锁一键构建与启动实拍](/images/zeroleak/05_mode_b_start.png)

> 为了防止还没验收好就直接撞进登录页，密室浏览器启动后默认打开在线防漏自检页 `https://cateacc.github.io/check.html`，确认出口无误后再手动访问 `claude.ai`。

---

## 第 4 步：跑一次 5 项掐断验收 + WebRTC 实测

回到总控菜单输入 `4` 回车，会自动运行 `verify.bat`（macOS / Linux 运行 `verify.sh`），实测 5 项硬指标：

1. 双容器 `proxy-gate` 与 `claude-box` 均为运行状态。
2. 强行绕过代理直连 `1.1.1.1`，必须被 `iptables OUTPUT DROP` 掐死（返回 `exit 28`，0 字节泄露）。
3. 直查 Docker 内置 DNS `127.0.0.11:53`，必须被 `iptables` 拦截（0 域名泄露）。
4. 海外出口 `ipinfo.io` 核验地区与运营商，落在大陆直接判失败。
5. 国内探针 `myip.ipip.net` 视角核验，确认国内网站同样看不到真实宽带。

![verify.bat 5 项物理断网锁全绿验收实拍](/images/zeroleak/06_mode_b_verify.png)

接着在密室浏览器里访问 `https://browserleaks.com/webrtc` 复查一眼：IPv6 为空、WebRTC 显示 `No Leak`、Local IP 与 Public IP 均为空，SDP 日志里只剩 `127.0.0.1`，可以放心登录账号：

![browserleaks.com/webrtc 零泄露实测实拍](/images/zeroleak/07_mode_b_webrtc.jpg)

---

## 第 5 步：模式 C 实操（全能 Linux 桌面：Chrome + 官方 Claude Desktop + Claude Code）

如果电脑有 **16 GB 以上内存**，希望把网页版、官方 Linux 桌面端和终端里的 Claude Code 全关进同一套物理断网锁里，在总控菜单里直接选 **`3`** 回车。

脚本会把模式 C 独立部署到 `%USERPROFILE%\ZeroLeak\claude-desktop`（默认端口 `3001`，与模式 B 互不冲突），首次构建需要拉取 Ubuntu XFCE 底座、官方 Google Chrome、Anthropic 官方 Linux APT 源的 `claude-desktop` 和 Node.js 22 / Claude Code，大约耗时 5~7 分钟，以后每次启动秒开。

启动完成后，Windows 会自动以 Chrome / Edge 的独立无地址栏应用窗口弹出 ZeroLeak 独立桌面，并自动挂载本地 `workspace` 目录，右上角时间已锁死为美国当地时间：

![模式 C 独立 Linux 桌面实拍](/images/zeroleak/08_mode_c_desktop.jpg)

在里面可以直接同时运行官方 Chrome、官方 `Claude for Linux` 桌面客户端以及预配好代理环境变量（`HTTP_PROXY` + `NODE_USE_ENV_PROXY=1`）的 Claude Code 终端：

![模式 C 三大核心程序同屏实拍](/images/zeroleak/09_mode_c_apps.jpg)

打开桌面里的 Chrome，默认就会跳转到 `https://cateacc.github.io/check.html` 做在线防漏自检。实测直接 100 / 100 满分零泄露，系统底层严格锁死 `en-US`，同时预装了 `fonts-noto-cjk` 中文字体，中文聊天和看文档都清晰无方块：

![模式 C 100 分防漏自检实拍](/images/zeroleak/10_mode_c_check100.jpg)

### 模式 C 常用操作与防封提醒

- **窗口自由拖大小**：在 XFCE 桌面里按住 **`Alt` + 鼠标右键** 在终端或任意窗口内拖动即可顺滑调整大小，比抠细边框顺手很多；点右上角 `+` 或双击标题栏可最大化。
- **终端字号缩放**：按 `Ctrl + Shift + =` 放大、`Ctrl + -` 缩小（或点顶部菜单 `View -> Zoom In / Zoom Out`）。
- **关于英文界面与汉化风险**：容器只装了中文字体保证中文不乱码，Claude 本体 100% 保持官方原版英文，不做任何篡改。切勿把系统或浏览器语言改成 `zh-CN`，也不要去解包修改 Claude Desktop 的 `app.asar` 或装 CDP 注入类汉化补丁，容易触发反自动化风控。

---

## 日常维护、持久化与多开

- **重启免重登**：Chrome Cookie、Claude、ChatGPT、官方 Claude Desktop 和 Claude Code 的登录状态全保存在 Docker 持久化数据卷里，平时选菜单 **`6`** 停机省内存、重启电脑或升级镜像都无需重新登录（切勿手动敲带 `-v` 的删卷命令）。
- **升级内核 / 桌面**：总控菜单选 **`5`** 拉取最新镜像并保留登录态；模式 C 桌面里也可以直接双击 `Update Claude` 一键通过代理升级官方客户端与 CLI。
- **一台电脑多开多个主号**：总控菜单选 **`7`**，脚本会自动复制一份独立文件夹 `claude-sandbox-2`，启动时换个不冲突的端口（如 `3002`）即可，容器与登录卷互相隔离。
- **规则与自检联动**：搭配 [vps-ip-check 仓库](https://github.com/CatEacc/vps-ip-check) 的四端分流规则（把 Claude 相关域名与遥测域固定锁死到同一家宽节点，切勿拦截遥测）效果更稳。

---

## 补充：高频风控红线与故障安全恢复（2026-12 更新）

1. **防封优先用网页版或 CLI，慎用官方 Claude Desktop 桌面端**：
   - 社区逆向实测已披露，官方 Claude Desktop（Windows / macOS）内置设备检查模块（`umber-finch`），会采集 `MachineGuid`、TPM 公钥、主板/BIOS、本地监听端口（含 `7890` 等常见代理端口）、RDP 会话及虚拟机特征；纯 `Claude Code CLI` 实测不含该模块。
   - 不要装任何第三方注入器或改包工具去伪造桌面端字段，反而容易触发防篡改检测。高价值号优先用**模式 A 原生 Chrome 跑网页版**，或放进**模式 B / C 物理断网锁**里跑网页版与 `Claude Code CLI`。
2. **macOS 用户避坑与同机换号彻底清指纹**：
   - macOS 宿主机直接跑 Claude 容易踩三个独有坑：合盖休眠唤醒触发重复重发或 `.oauth_refresh.lock` 死锁；忘关定位导致时区自动弹回国内；多代理软件抢系统代理时桌面端静默裸连。有条件直接上**模式 C（Docker 独立 Linux 桌面）**一次避开。
   - 新版 Claude Code 会生成持久 ECDSA P-256 设备密钥，只执行 `/logout` 不会清除。换号必须新建独立环境目录（或删除旧环境里的 `.device-keys.json` 与 `.claude.json`）；在 macOS 宿主机跑过 CLI 的，还要去「钥匙串访问」手动删掉 `Claude Code-device-keys`。
   - **不要装读取本地 Cookie / OAuth 的第三方用量监控插件**（如 CodexBar、OpenUsage、Orca 等），Anthropic 条款已明确禁止，查额度只用官方 `/usage` 或网页后台。
   - 本地代理如果开了通用去广告规则，把 `withpersona.com`、`fpcdn.io`、`fptls.com` 和 `fpjs.io` 排在拦截规则之前走代理放行，避免触发 Persona 身份验证时误杀探针导致秒拒。
3. **遇 401 / 429 掉登录严禁连点 `/login`**：
   - 遇到刷新锁报错、Cloudflare 验证或被踢登出时，反复狂点重登极易撞上重放/接管风控。正确顺序是：**彻底关掉所有终端、VS Code 和桌面端 -> 运行 `claude update` 升级到最新版 -> 手动删掉残留的 `.oauth_refresh.lock` -> 只重新登录 1 次**。
   - 个人日常开发建议同时保持 **1-3 路并发**（别超过 5 路），新号或刚换环境时避免 24 小时挂机连轴把 5 小时和周额度反复打满。
