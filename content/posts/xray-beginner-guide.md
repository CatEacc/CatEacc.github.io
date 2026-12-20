---
title: "Xray 一键搭建保姆图文教程（纯小白 4 步搞定）"
date: 2026-12-17T15:20:00+08:00
tags: ["Xray", "图文教程", "新手搭建", "教程"]
description: "零知识诅咒、纯小白 4 步搞定 Xray 一键搭建：不讲晦涩黑话、不做选择题，手把手教租云电脑、电脑自带黑框右键粘贴登录、15 秒一键安装与手机扫码直连。"
---
**先用 3 句大白话看懂我们在干嘛（不用记任何英文术语）：**
1. **买 VPS** = 租一台放在美国、24 小时不关机的云电脑；
2. **跑一键脚本** = 在你电脑上远程登录那台云电脑，粘贴一句话，让它 15 秒自动把上网服务装好；
3. **导入二维码 / 链接** = 把云电脑吐出来的“专属上网密码”扫进手机或电脑软件，点一下就能上网。

> **只想省心用 Claude / ChatGPT / TikTok、不想自己租云电脑维护？**
> 普通云电脑容易触发 AI 平台风控，可以直接用我们自营的 **[LooriHost 原生双 ISP 住宅家宽](https://cateacc.github.io/residential.html)**（美国 AT&T / Verizon & 台湾 HiNet + DMIT CN2 GIA 双线主备，开箱即用，实测与报价直接私信 Telegram 客服 [@yuanshenSHBot](https://t.me/yuanshenSHBot)）。

想自己动手拥有一台专属节点？**别做选择题，按下面 4 步闭眼照抄就行：**

---

## 第 1 步：租一台海外云电脑，抄下 3 个数字

新手直接买 **[BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)**（支持支付宝，晚高峰稳，后台 30 秒一键装系统；想看另一家顶配备选也可看 **[DMIT](https://www.dmit.io/aff.php?aff=27495)**，链接含推广返佣、官网同价）。

1. 买完后登录搬瓦工官网，点右上角 **`Client Area` -> `Services` -> `My Services`**，点蓝色按钮 **`KiwiVM Control Panel`** 进入管理后台；
2. 如果系统不是 Debian 12，在左侧点 `Install new OS` -> 选 **`debian-12-x86_64`** 点重装（等 30 秒刷新）；
3. 在首页记下这 **3 个信息**（抄在记事本里）：
   - **IP 地址**（例如 `104.22.33.44`）
   - **SSH 端口**（搬瓦工通常是 5 位数字，如 `27654`；其他大多数商家是 `22`）
   - **root 密码**（开通邮件里或重装完页面直接显示的密码）

---

## 第 2 步：打开电脑自带黑框，连上这台云电脑

不用去网上乱下任何 SSH 软件，Windows 和苹果电脑自带就够用：

- **Windows**：同时按键盘 **`Win + R`** -> 输 **`cmd`** -> 按回车，弹出一个黑色窗口；
- **Mac**：同时按 **`Command + 空格`** -> 输 **`终端`** -> 按回车打开。

在窗口里输入下面这行（把 `端口` 和 `你的IP` 换成第 1 步抄的数字，**注意英文空格和短横线**）：

```bash
ssh -p 端口 root@你的IP
```

> 比如端口是 `27654`、IP 是 `104.22.33.44`，就输 `ssh -p 27654 root@104.22.33.44` 按回车。

**看到下面 3 个画面完全正常，照做就行：**
1. 弹出 `Are you sure you want to continue connecting (yes/no)?` -> 敲 **`yes`** 按回车；
2. 弹出 `password:` 时，**键盘敲字或粘贴屏幕完全不会显示星号**（这是系统的密码隐藏保护）。先复制好第 1 步的 root 密码，在 Windows 黑框里**点一下鼠标右键就是粘贴**（Mac 按 `Command + V`），贴完直接按回车；
3. 看到最左边变成 **`root@xxx:~#`**，说明你已经成功登进云电脑了！

---

## 第 3 步：粘贴这一句话，15 秒自动装完

复制下面整行命令，在黑框里点鼠标右键粘贴，按回车：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/pure.sh)
```

![Xray 纯净版交互菜单](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/xray_pure_menu.png)

出现菜单后：
1. 输入 **`1`** 按回车（安装最稳、免域名的主流方案）；
2. 后面问端口、问伪装域名，**全部直接按回车用默认推荐值**就行（脚本会自动测速挑最快的）；
3. 等 15 秒跑完，黑框里会打印出**一个二维码**和一条 **`vless://...`** 开头的长链接：
   - **给手机用**：别复制了，下一步直接用手机扫屏幕上的二维码最简单；
   - **给电脑用**：用鼠标左键把整条 `vless://...` 拖选变白，在 Windows 黑框里**点一下鼠标右键**就复制好了。

---

## 第 4 步：装软件，扫一下 / 粘一下就能上网

每个设备只选 **1 个最省心的软件**，别纠结：

- **Windows 电脑 -> 下 `v2rayN`**
  1. 打开 [v2rayN 下载页](https://github.com/2dust/v2rayN/releases)，找文件名带 **`v2rayN-windows-64-With-Core.zip`** 的那个点下载（如果还没梯子直连 GitHub 慢，可多刷新两次或先用手机流量下好传电脑）；
  2. 解压文件夹，双击里面蓝色图标的 **`v2rayN.exe`**；
  3. 点一下软件界面，按 **`Ctrl + V`** 把刚才复制的 `vless://...` 粘进去；
  4. 点一下刚出现的节点，按键盘 **回车键** 选中它；
  5. 软件最底下一栏：系统代理选 **「自动配置系统代理」**，路由选 **「绕过大陆」**，顺手打开 **「Tun 模式」**。现在打开浏览器访问 Google 试试，成了！
- **Mac 电脑 -> 下 `FlClash`**
  1. 打开 [FlClash 下载页](https://github.com/chen08209/FlClash/releases)，苹果 M 芯片下带 `arm64.dmg`、老 Intel 芯片下 `amd64.dmg`，安装打开；
  2. 导入配置后，模式保持 **Rule（规则模式）**，顺手打开 **TUN** 和设置里的 **「统一延迟」**。
- **iPhone / iPad -> 用 `Shadowrocket`（小火箭）**
  1. 用美区 Apple ID 在 App Store 下载安装；
  2. 点左上角**扫一扫**，直接对准第 3 步电脑黑框里的二维码扫一下，打开顶部总开关就能用。
- **Android 手机 -> 下 `v2rayNG`**
  1. 打开 [v2rayNG 下载页](https://github.com/2dust/v2rayNG/releases)，下 `arm64-v8a.apk` 安装；
  2. 点右上角 **`+`** -> **扫描二维码**，扫第 3 步黑框里的二维码，点右下角启动按钮就能用。

---

## 进阶与排障（新手用不上不用点开，遇到问题再展开）

<details>
<summary>1. 装完连不上 / 很卡怎么办？（30 秒自查表）</summary>

- **刚买完 VPS 连不上 SSH**：刚付款机器可能还在开机（Pending），等 2 分钟再试。
- **装完节点完全没网**：① 如果你用的是甲骨文、AWS、阿里云等云厂商，先去后台「安全组 / 防火墙」放行你选的端口；② 打开 `https://tcp.ping.pe/` 输入 `你的IP:端口`，海外全绿、国内全红说明端口被拦，重跑第 3 步脚本换一个端口即可。
- **淘宝、微信、抖音突然变慢**：检查客户端是不是误开了 **Global（全局模式）**，立刻切回 **Rule（规则模式 / 绕过大陆）**（详见 [代理模式与 TUN](https://cateacc.github.io/posts/proxy-modes-and-tun/) 和 [DNS 分流](https://cateacc.github.io/posts/dns-split-and-leak/)）。
- **Telegram 图片发不出、一直转圈**：手机去 TG `设置 -> 数据和存储 -> 自动下载媒体` 关掉群组和频道的自动下载（电脑在 `设置 -> 高级`）。
- **小火箭测速数字偏高**：自建直连节点去小火箭 `设置 -> 延迟测试方法` 选 **TCP**（详解见 [测速与延迟真相](https://cateacc.github.io/posts/latency-and-speedtest/)）。

</details>

<details>
<summary>2. 想要网页多用户管理面板（3x-ui 版）怎么装？</summary>

把第 3 步命令换成下面这行：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/setup.sh)
```

![3x-ui 交互菜单](https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/docs/xray_menu.png)

为防止面板被全网扫描爆破，脚本默认锁死在 `127.0.0.1`。需要进后台时，在自己电脑新开一个 `cmd` 窗口跑 `ssh -L 20530:127.0.0.1:<面板端口> root@你的IP -N`，然后浏览器打开 `http://127.0.0.1:20530/<面板路径>`。

</details>

<details>
<summary>3. 用 Claude / ChatGPT / TikTok 防封与更多实战专栏</summary>

- 每次登录高风控账号前，先跑一遍 [100 分网络防泄漏在线自检](https://cateacc.github.io/check.html)；
- Windows 本地推荐搭配 70KB 免安装的 [ZeroLeak 隔离工作台](https://github.com/CatEacc/ZeroLeak)；
- 延伸阅读：[三网线路怎么选](https://cateacc.github.io/posts/three-network-routes/) | [挑真家宽 6 条硬规则](https://cateacc.github.io/posts/residential-isp-check/) | [`/24` 连坐送中与廉价 SOCKS5 避坑](https://cateacc.github.io/posts/ip-send-to-china-and-socks5-trap/) | [Cloudflare 优选与一线排障手册](https://github.com/CatEacc/vps-xray-runbook/wiki/Cloudflare%E4%BC%98%E9%80%89%E4%B8%8E%E5%AE%9E%E6%88%98%E6%8E%92%E9%9A%9C%E6%89%8B%E5%86%8C)。

</details>
