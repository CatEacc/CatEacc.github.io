---
title: "连公共 Wi-Fi 时认证页是怎么弹出来的？Captive Portal 原理拆解"
date: 2026-12-25T16:40:00+08:00
categories: ["技术科普"]
tags: ["科普", "网络协议", "Wi-Fi", "RFC"]
tagline: "为什么连上酒店或机场 Wi-Fi 会自动弹窗？拆解操作系统探测机制与 RFC 8910 新标准。"
description: "从老式 HTTP 302 劫持讲到 RFC 8910 / RFC 8908 现代认证门户协议，附带手机连上公共 Wi-Fi 却死活弹不出登录页时的快速自救办法。"
cover: "/cover-prism.png"
---

住酒店、逛商场或者在机场连公共 Wi-Fi 时，经常会遇到这样一幕：刚点完连接，手机顶栏还没来得及亮起信号满格，屏幕就自动弹出一个网页让你输手机号或者点“同意上网”。

很多人以为是路由器主动把网页“推”到了手机上。实际上网络层根本没法强行让你的手机打开浏览器，这套机制叫 **Captive Portal（强制认证门户）**，全靠操作系统自己主动去“撞墙”触发的。

## 传统做法：靠明文 HTTP 劫持“撞墙”

在很长一段时间里，所有操作系统用的都是同一套土办法：只要 Wi-Fi 拿到 DHCP 分配的 IP 地址，系统后台立刻发一个 **明文 HTTP（非 HTTPS）** 请求到自家服务器。

不同系统的探测地址各不相同：

- **Apple（iOS / macOS）**：请求 `http://captive.apple.com/hotspot-detect.html`，正常联网时服务器返回简单的 `Success`。
- **Android（原生）**：请求 `http://connectivitycheck.gstatic.com/generate_204`，正常联网时返回 HTTP 状态码 `204 No Content`。国内定制 ROM（小米、华为、OPPO 等）通常会换成自家国内域名，避免连不上 Google 导致满屏叹号。
- **Windows**：NCSI 服务请求 `http://www.msftconnecttest.com/connecttest.txt`，正常返回 `Microsoft Connect Test`。

路由器或认证网关（AC）就守在半路上。发现你还没认证，它直接截获这个 80 端口的明文 HTTP 请求，回你一个 `302 Found`，把你重定向到酒店的登录页面。

操作系统一看：“我本来要的是 `204` 或 `Success`，你怎么给我回了个 `302` 跳转？”系统立刻明白当前网络被门户拦住了，于是自动拉起内置的轻量级 WebView 窗口，把那个登录页展示给你。

## 为什么明文探测越来越不好用

这套靠“中间人劫持 HTTP”的办法虽然撑了十几年，但毛病也很明显：

1. **跟 HTTPS 全站加密冲突**：现在浏览器动不动就 HSTS 强制跳转 HTTPS，如果网关敢劫持 443 端口，浏览器只会直接甩给你一张红彤彤的证书错误警告，根本打不开登录页。
2. **没法告诉你还能用多久**：老办法只能判断“通”或“不通”。你买了 2 小时机场高速 Wi-Fi，系统根本不知道什么时候到期，往往写邮件写到一半突然断网。
3. **探测域名容易被误杀**：有些企业内网或者自定义 DNS 规则把 `gstatic.com` 屏蔽了，手机就会误以为网络没通，疯狂弹窗或者自动切回 5G 流量。

## 现代标准：RFC 8910 与 RFC 8908

为了彻底摆脱“装成中间人劫持流量”这种脏活，IETF 推出了两套配合使用的现代标准：

- **RFC 8910（DHCP / RA 告知门户地址）**：你在连 Wi-Fi 拿 IP 的那一刻，路由器在 DHCP Option 114（IPv4）或 Router Advertisement Option 37（IPv6）里直接附带一个 URL，大方地告诉手机：“我的认证 API 地址在这里，别去瞎猜了。”
- **RFC 8908（Captive Portal JSON API）**：手机收到 URL 后，直接用安全的 HTTPS 去拉一段标准 JSON，里面明明白白写着当前状态：

```json
{
  "captive": true,
  "user-portal-url": "https://portal.example.com/login",
  "venue-info-url": "https://portal.example.com/info",
  "seconds-remaining": 3600,
  "bytes-remaining": 1073741824
}
```

如果 `captive` 是 `true`，系统就打开 `user-portal-url` 让你登录；登录成功后网关把 `captive` 改成 `false`，还能顺带把剩余时间（`seconds-remaining`）和剩余流量告诉手机。目前 iOS、macOS 和新版 Android 都已经原生支持这套标准，只是很多老旧商场的 AC 设备还没升级，所以两种机制目前是并存的。

## 死活弹不出登录页怎么快速自救

出差住酒店经常碰到 Wi-Fi 连上了，却死活不弹认证页，网页全打不开。十有八九是因为你手机或电脑上开了自定义加密 DNS（DoH / DoT）、代理软件（TUN 模式），或者浏览器把所有请求都自动升级成了 HTTPS。

按下面三步排查，十秒钟就能解决：

1. **临时关掉代理软件与私人 DNS**：把代理客户端的 TUN / VPN 开关先关掉，安卓把设置里的“私人 DNS”临时切回自动，确保系统能连上酒店自己的内网 DNS。
2. **手动访问一个纯明文 HTTP 触发页**：在浏览器地址栏直接敲 `http://neverssl.com` 或者 `http://captive.apple.com`（注意开头必须是 `http://` 而不是 `https://`），只要网关还在拦截 80 端口，页面立刻就会跳到认证界面。
3. **直接敲默认网关 IP**：如果上面还是没反应，看一眼手机 Wi-Fi 详情里的“路由器 / 网关”地址（比如 `10.0.0.1` 或 `192.168.100.1`），直接丢进浏览器打开，很多认证系统会自动从网关根路径把你转到登录页。

等认证通过、刷得出普通网页了，再把代理和加密 DNS 重新打开就行。
