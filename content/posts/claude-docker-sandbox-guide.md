---
title: "ZeroLeak 零泄露防封隔离沙箱保姆图文教程（一行命令 + 双模式逐屏实拍）"
date: 2026-12-24T09:50:00+08:00
tags: ["AI防封", "Claude", "Docker", "ZeroLeak", "图文教程"]
description: "手把手从一行 PowerShell 总控菜单开始，实拍模式 A 轻量单文件 EXE（一键同步时区）与模式 B Docker 双容器物理断网锁（全自动装 Docker/WSL2 + 5 项全绿验收）。"
---

> 本地沙箱负责 0 泄露与不串号，但如果出口 IP 本身是机房段仍可能被风控。需要原生双 ISP 静态住宅出口可看 [LooriHost 双 ISP 家宽](/residential.html)（美国 ATT / Verizon & 台湾 HiNet，私信 [`@yuanshenSHBot`](https://t.me/yuanshenSHBot)）。

很多人用 Claude、ChatGPT 或 Codex 莫名其妙被封，排查下来往往卡在两个地方：浏览器共用主号 Cookie 串号，或者电脑休眠唤醒、代理软件抽风那一两秒，后台请求直接顺着国内宽带裸奔出去了。

开源项目 [CatEacc/ZeroLeak](https://github.com/CatEacc/ZeroLeak) 现在把轻量版和硬核版都收进了一个统一的一键总控菜单里，不用自己 `git clone`，也不用自己找官网装 Docker 或手动翻控制面板改时区。

---

## 先选模式：模式 A 还是模式 B？

- **模式 A（约 108KB 单文件 `ZeroLeak.exe`）**：适合日常多号、不想装 Docker 的人。自带独立黑猫盾徽图标，打开后跑完 6 项体检（双库家宽验真 + `claude.ai/cdn-cgi/trace` 实见 IP 比对 + 一键同步出口时区），直接拉起独立 Profile 原生 Chrome 或带 HTTP 代理的 `Claude Code` 终端。
- **模式 B（Docker 双容器物理断网锁）**：适合 Claude Max 主号或高价值账号。内置 `Xray-core` 和 `iptables OUTPUT DROP` 规则，把 Docker 内置 DNS `127.0.0.11` 一并封死，代理就算当场崩溃也 0 字节回退直连。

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

在总控菜单里输入 `1` 回车，脚本会自动把最新带暗夜黑猫图标的 `ZeroLeak.exe` 下载到桌面并启动（如果以后出新版本，再按一次 `1` 会自动关掉旧进程并覆盖更新）。

打开后的工作台如下，桌面、窗口与托盘四处图标全部统一为暗夜黑猫盾徽：

![ZeroLeak v1.0.1 工作台界面实拍](/images/zeroleak/02_mode_a_ui.jpg)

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

回到总控菜单输入 `3` 回车，会自动运行 `verify.bat`（macOS / Linux 运行 `verify.sh`），实测 5 项硬指标：

1. 双容器 `proxy-gate` 与 `claude-box` 均为运行状态。
2. 强行绕过代理直连 `1.1.1.1`，必须被 `iptables OUTPUT DROP` 掐死（返回 `exit 28`，0 字节泄露）。
3. 直查 Docker 内置 DNS `127.0.0.11:53`，必须被 `iptables` 拦截（0 域名泄露）。
4. 海外出口 `ipinfo.io` 核验地区与运营商，落在大陆直接判失败。
5. 国内探针 `myip.ipip.net` 视角核验，确认国内网站同样看不到真实宽带。

![verify.bat 5 项物理断网锁全绿验收实拍](/images/zeroleak/06_mode_b_verify.png)

接着在密室浏览器里访问 `https://browserleaks.com/webrtc` 复查一眼：IPv6 为空、WebRTC 显示 `No Leak`、Local IP 与 Public IP 均为空，SDP 日志里只剩 `127.0.0.1`，可以放心登录账号：

![browserleaks.com/webrtc 零泄露实测实拍](/images/zeroleak/07_mode_b_webrtc.jpg)

---

## 日常维护与多开

- **停机省内存**：平时不用时在总控菜单选 `5` 停止沙箱。你的登录 Cookie 存在 Docker 命名卷里，下次按 `2` 秒开免重登。
- **升级浏览器内核**：总控菜单选 `4` 拉取最新 Chromium 镜像（超过 30 天未更新时启动脚本也会黄字提醒），Cookie 同样保留。
- **一台电脑多开多个主号**：总控菜单选 `6`，脚本会自动复制一份独立文件夹 `claude-sandbox-2`，启动时把端口改成 `3001` 即可，两套容器与登录卷互相隔离。
- **规则与自检联动**：搭配 [vps-ip-check 仓库](https://github.com/CatEacc/vps-ip-check) 的四端分流规则（把 Claude 相关域名与遥测域固定锁死到同一家宽节点，切勿拦截遥测）效果更稳。
