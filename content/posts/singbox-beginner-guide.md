---
title: "256M 小鸡 sing-box 一键搭建保姆图文教程（纯小白 4 步搞定）"
date: 2026-12-11T19:05:00+08:00
tags: ["sing-box", "Hysteria2", "图文教程", "新手搭建", "教程"]
description: "零知识诅咒、纯小白 4 步搞定 256M 小鸡 sing-box 一键搭建：仅占 20MB 内存，手把手教租云电脑、自带黑框登录、一键部署 REALITY + Hy2 端口跳跃与扫码直连。"
---
**先用 3 句大白话看懂我们在干嘛（不用记任何英文术语）：**
1. **买 VPS** = 租一台放在海外的 24 小时云电脑（哪怕只有 256MB 极小内存，这套方案也只占 ~20MB，稳跑不卡死）；
2. **跑一键脚本** = 用你电脑自带黑框远程登上去，粘贴一句话，15 秒自动装好上网服务；
3. **扫二维码 / 粘链接** = 把黑框吐出来的“专属上网密码”扫进手机或电脑软件，直接上网。

> **只想省心用 Claude / ChatGPT / TikTok、不想自己折腾云电脑？**
> 普通机房云电脑容易触发 AI 平台风控，可以直接用我们自营的 **[LooriHost 原生双 ISP 住宅家宽](https://cateacc.github.io/residential.html)**（美国 AT&T / Verizon & 台湾 HiNet + DMIT CN2 GIA 双线主备，开箱即用，实测与报价直接私信 Telegram 客服 [@yuanshenSHBot](https://t.me/yuanshenSHBot)）。

想自己动手用小内存云电脑搭一台抗丢包节点？**按下面 4 步闭眼照抄就行：**

---

## 第 1 步：租一台海外云电脑，抄下 3 个数字

稳定主力推荐 **[BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)**（支持支付宝，后台 30 秒装系统）或 **[DMIT](https://www.dmit.io/aff.php?aff=27495)**（美西/亚太晚高峰极稳，链接含推广返佣、官网同价）。如果你手里已经有 256MB / 512MB 便宜小鸡，直接用就行。

1. 后台装系统时选 **Debian 12（64 位）**（最省内存）；
2. 在商家后台（搬瓦工在 `Client Area -> Services -> My Services -> KiwiVM Control Panel`）记下 3 个数字：
   - **IP 地址**（例如 `104.22.33.44`）
   - **SSH 端口**（大多数商家是 `22`，搬瓦工是 5 位数字）
   - **root 密码**

---

## 第 2 步：打开电脑自带黑框，连上云电脑

- **Windows**：按 **`Win + R`** -> 输 **`cmd`** -> 回车；
- **Mac**：按 **`Command + 空格`** -> 输 **`终端`** -> 回车。

输入下面这行（替换成你自己的端口和 IP，注意英文空格）：

```bash
ssh -p 端口 root@你的IP
```

- 第一次连弹出 `(yes/no)?` -> 敲 **`yes`** 回车；
- 弹出 `password:` 时**屏幕不会显示任何星号**，先复制密码，在 Windows 黑框里**点一下鼠标右键就是粘贴**（Mac 按 `Command + V`），直接按回车；
- 看到左边出现 **`root@xxx:~#`** 就登进来了。

---

## 第 3 步：粘贴这一句话，15 秒自动装完

复制下面整行命令，在黑框里点鼠标右键粘贴，按回车：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/singbox.sh)
```

![sing-box 交互菜单实拍](https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/docs/singbox_menu.png)

出现菜单后：
1. 日常最稳选 **VLESS-REALITY**（一路回车用默认推荐端口与自动测速域名）；
2. 如果你所在地区晚高峰丢包严重，可以再跑一次脚本加装一个 **Hysteria 2**（晚高峰抗丢包非常猛，脚本会自动配好端口跳跃），两条协议同机共存互为备份；
3. 跑完后黑框会直接打印出**二维码**和节点链接：手机直接扫屏幕上二维码，电脑鼠标左键拖选链接后点右键复制。

---

## 第 4 步：装软件，扫一下 / 粘一下就能上网

- **Windows 电脑 -> `v2rayN`**：去 [v2rayN 下载页](https://github.com/2dust/v2rayN/releases) 下 **`v2rayN-windows-64-With-Core.zip`** -> 解压双击 `v2rayN.exe` -> 按 **`Ctrl + V`** 导入 -> 选中节点按回车 -> 底部开「自动配置系统代理」+「绕过大陆」+「Tun 模式」。
- **Mac 电脑 -> `FlClash`**：去 [FlClash 下载页](https://github.com/chen08209/FlClash/releases) 下对应安装包（M 芯片 `arm64.dmg` / Intel `amd64.dmg`）-> 导入后保持 **Rule 规则模式 + 开启 TUN**，并在设置里打开 **「统一延迟」**。
- **iPhone / iPad -> `Shadowrocket`（小火箭）**：左上角扫一扫直接扫电脑黑框里的二维码，打开开关即可。
- **Android 手机 -> `v2rayNG`**：去 [v2rayNG 下载页](https://github.com/2dust/v2rayNG/releases) 下 `arm64-v8a.apk` -> 右上角 `+` 扫描二维码 -> 点右下角启动。

---

## 进阶与排障（遇到问题再点开看）

<details>
<summary>1. 装完连不上 / Hy2 断流怎么办？（30 秒自查）</summary>

- **完全连不上**：检查甲骨文/AWS/阿里云等后台「安全组防火墙」是否放行了你的 TCP 端口和 Hy2 UDP 端口段（默认 `20000-50000`）；用 `https://tcp.ping.pe/` 测 `IP:端口` 确认端口未被墙。
- **Hysteria 2 延迟正常但频繁断流**：部分省份宽带（如福建等）或校园网对海外 UDP 做定向干扰，**直接切回同机部署的 VLESS-REALITY** 即可。
- **不要乱填 Hy2 带宽**：手动改客户端带宽时按家里真实物理宽带填写，乱填 1000Mbps 会打满路由器缓冲反而变卡。
- **国内 App 变慢 / Telegram 转圈**：确保客户端开的是 **Rule（规则模式）** 而非全局；TG 设置里关掉群组/频道「自动下载媒体」（详见 [QoS 与排障指南](https://cateacc.github.io/posts/qos-router-and-tg-troubleshoot/)）。

</details>

<details>
<summary>2. 给进阶玩家的技术细节与延伸阅读</summary>

- 脚本默认开启跨境高丢包实测吞吐更高的 **`BBRv1 + fq`**（不盲目换保守的 BBRv3）、双层封禁出站 **`TCP 25`** 防发信封机，并原生适配 `sing-box v1.14+` 新版 `sniff` + `resolve` 路由动作；
- 延伸阅读：[Hysteria 2 深度拆解](https://cateacc.github.io/posts/hysteria2-deep-dive/) | [三网线路怎么选](https://cateacc.github.io/posts/three-network-routes/) | [100 分网络防泄漏在线自检](https://cateacc.github.io/check.html) | [ZeroLeak 70KB 防封工作台](https://github.com/CatEacc/ZeroLeak) | [挑真家宽 6 条硬规则](https://cateacc.github.io/posts/residential-isp-check/)。

</details>
