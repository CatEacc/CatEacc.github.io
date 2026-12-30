---
title: "无公网 IPv4 怎么办？OpenWRT 用 STUN + natmap 打洞实战"
date: 2026-12-29T14:20:00+08:00
categories: ["折腾实战"]
tags: ["折腾", "OpenWRT", "NAT打洞", "STUN", "宽带"]
tagline: "家里被运营商关进 CGNAT 大内网，只要是全锥形 NAT，用 natmap 照样能给 BT 和内网服务打通公网端口。"
description: "实操在 OpenWRT 软路由上用 natmap 配合 STUN 穿透运营商 CGNAT（NAT1），无需公网 IPv4 即可为 qBittorrent、WireGuard 或内网网页服务拿到直连公网端口。"
cover: "/cover-fiber.jpg"
---

现在新装家庭宽带，电信和联通收回公网 IPv4 越来越狠，移动更是一直把家宽关在 `100.64.x.x` 的 CGNAT 大内网里。没了公网 IPv4，玩 PT/BT 下载经常连不上别人（做种没上传），自建 WireGuard 回家也只能找中转。

但很多人忽略了一件事：就算运营商只给了你内网 IP，只要你所在地区的宽带属于 **NAT1（Full Cone，全锥形 NAT）**，你依然可以通过 **STUN + `natmap`** 在运营商网关上主动“打”出一个公网端口，让外网设备直接连进来。

## 先测一下你家宽带能不能打洞

并不是所有大内网都能打洞。判断标准很简单：测一下你的 NAT 类型是不是 **Full Cone（NAT1）**。

前提是先把光猫改桥接、由 OpenWRT 自己拨号，并在 OpenWRT 防火墙里开启 FullCone NAT（减少自家路由器额外加一层限制）。然后在 OpenWRT 终端里跑一下检测，或者在局域网电脑上用 `NatTypeTester` 测一眼：
- **Full Cone（NAT1）**：恭喜，打洞成功率极高，TCP 和 UDP 都能稳定映射出公网端口。
- **Symmetric（NAT4，对称型 NAT）**：基本打不通，老老实实用 IPv6 或 Tailscale 吧。

## 原理一句话讲明白

全锥形 NAT 有个特性：一旦内网某个固定源端口（比如 `12345`）主动向公网 STUN 服务器发了一个包，运营商网关就会给它分配一个公网 `IP:Port`（比如 `112.x.x.x:48291`），并且**允许公网上任何其他 IP 主动往这个 `48291` 端口发包**，网关会原封不动转回你内网的 `12345` 端口。

`natmap` 干的活非常纯粹：
1. 持续向公共 STUN 服务器发心跳保活（每隔几十秒发一次），防止运营商网关把这条映射记录回收。
2. 一旦拿到公网 `IP:Port`，立刻把它转发到你指定的内网目标（比如 NAS 上的 qBittorrent 端口、或者本机 WireGuard 端口），并自动触发一段回调脚本，去更新 qBittorrent 的监听端口或刷新 Cloudflare DNS 记录。

## OpenWRT 安装与实战配置（以 qBittorrent 为例）

OpenWRT 24.10 及官方软件源已经直接收录了 `natmap` 和 LuCI 界面（如果你刷的是较新的 OpenWRT 25.x / Snapshot，把 `opkg install` 换成 `apk add` 即可）：

```bash
opkg update
opkg install natmap luci-app-natmap
```

装完推荐直接在网页后台 **服务 -> NATMap** 里新建实例配置（比手敲命令行直观得多，也方便开机自启）：
- **协议**：TCP（用于 BT/PT 监听或网页；WireGuard 选 UDP）
- **绑定接口**：`wan`
- **STUN 服务器**：`turn.cloudflare.com`（端口 `3478`，国内也可以换 `stun.miwifi.com` 或 `stun.chat.bilibili.com`）
- **HTTP 保活服务器**：`cp.cloudflare.com` 或 `www.qq.com`（TCP 模式必填）
- **转发目标**：填入内网 NAS 的 IP 与 qBittorrent 端口（例如 `192.168.1.10:51413`）
- **通知脚本**：`/root/update_qb.sh`（每次公网映射端口变化时自动触发，脚本会收到 `$1` 公网 IP 和 `$2` 公网端口）

如果想先在 SSH 里用命令行直接测试通不通，也可以手跑一行（不同版本 `natmap` 参数略有差异，以 `natmap -h` 为准）：

```bash
natmap -s turn.cloudflare.com -h cp.cloudflare.com -b 51413 -t 192.168.1.10 -p 51413 -e /root/update_qb.sh
```

### 自动把打洞端口同步给 qBittorrent

BT/PT 下载的关键，是让 qBittorrent 知道“我现在对外宣告的监听端口变成了 `$2`”。写一个极简的 `/root/update_qb.sh`（记得 `chmod +x`）：

```bash
#!/bin/sh
PUB_IP="$1"
PUB_PORT="$2"
QB_URL="http://192.168.1.10:8080"

# 开启 qBittorrent 的“对本地子网跳过身份验证”后可直接调用 WebUI API
curl -s -X POST "${QB_URL}/api/v2/app/setPreferences" \
  --data-urlencode "json={\"listen_port\":${PUB_PORT}}"

logger -t natmap "Updated qBittorrent port to ${PUB_IP}:${PUB_PORT}"
```

只要 STUN 打洞成功，qBittorrent 底部的小地球图标立刻就会从黄色的“火焰”变成绿色，哪怕没有公网 IPv4，上传连接数和做种速度也能立刻拉满。

## 两个容易踩的坑

1. **防火墙记得放行本地绑定端口**：OpenWRT 的 WAN 区域默认拦截一切入站流量，必须在防火墙流量规则（Traffic Rules）里把 `natmap` 绑定的那个端口（如 `51413` TCP/UDP）放行，否则运营商网关把包转到你路由器门口，结果被你自己防火墙拦死了。
2. **公网端口不是永久固定的**：宽带重拨或者运营商 NAT 表刷新时，分配给你的公网端口会变。跑 BT 靠回调脚本自动改监听端口就行；如果要拿来连内网 HTTPS 网页或 SSH，可以在回调脚本里顺手把新端口写进 Cloudflare DNS 的 `SRV` 记录或者发一条 Telegram 通知给自己。
