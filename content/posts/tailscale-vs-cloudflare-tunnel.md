---
title: "内网穿透怎么选：Tailscale 虚拟组网 vs Cloudflare Tunnel 实测对比"
date: 2026-12-27T11:10:00+08:00
categories: ["折腾实战"]
tags: ["折腾", "Tailscale", "Cloudflare", "内网穿透", "Homelab"]
tagline: "家里没公网 IP 怎么连回 NAS 和内网服务器？对比两套主流零配置方案的适用边界。"
description: "从底层原理与直连打洞率出发，结合国内延迟和安全性，对比 Tailscale（含自建 DERP）与 Cloudflare Tunnel 的真实体验，给出不同场景的选型建议。"
cover: "/cover-prism.png"
---

家里放了一台 NAS、PVE 宿主机或者开发机，出门在外想连回家拿个文件、SSH 敲两行命令，但运营商不给公网 IPv4，怎么办？

早些年大家都是买台国内 VPS 自己搭 `frp`，光写配置文件和续签证书就够折腾一阵。现在个人 Homelab 最省心的两套方案，基本锁定在 **Tailscale** 和 **Cloudflare Tunnel** 上。两者的定位完全不同，搞清边界就能少走弯路。

## 两套方案的底层差别

- **Tailscale（P2P 虚拟局域网）**：基于 WireGuard 协议，给你的每台常用设备（手机、笔记本以及家里 NAS 或海外 VPS）发一个 `100.x.y.z` 的专属内网 IP。两台设备互访时，Tailscale 协调服务器会帮忙做 NAT 打洞，**打洞成功就直接点对点加密直连**，流量不经过第三方服务器；实在打不通（比如双方都是对称 NAT），才退回官方或自建的 DERP 中继节点转发。
- **Cloudflare Tunnel（反向代理隧道）**：在家里机器上跑一个轻量守护进程 `cloudflared`，由内网主动向 Cloudflare 边缘节点建立加密长连接，再把你内网的某个 HTTP/HTTPS 服务（比如 `192.168.1.10:8096`）直接绑定到你托管在 CF 上的二级域名（如 `media.example.com`）。外网任何人打开这个网址，流量都经由 CF 节点反向代理回你家里。

## 真实体验对比：各自强在哪，坑在哪

| 对比维度 | Tailscale | Cloudflare Tunnel |
|---|---|---|
| **访问前提** | 访问端必须装客户端并登录同一账号 | 浏览器打开域名就能用，零客户端门槛 |
| **直连速度** | 打洞成功后跑满家里上行宽带（百兆轻松） | 全程走 CF 边缘节点中转，晚高峰国内直连较慢 |
| **协议支持** | 全协议（SSH、SMB 挂载与任意 TCP/UDP 端口） | 主打 HTTP/HTTPS 网页服务（SSH/RDP 需配合客户端） |
| **暴露风险** | 仅对自己的设备可见，公网完全扫不到端口 | 域名暴露在公网，必须加 Zero Trust 登录验证 |
| **合规定位** | 走自家宽带流量，传大文件、看 4K 原盘毫无限制 | CF 免费版条款限制大流量视频/非 HTML 媒体缓存 |

从实际使用体验看，**Tailscale 在国内最大的痛点是官方 DERP 节点全在海外**。如果两头网络都是全锥形 NAT，直连延迟只有十几毫秒；一旦你在公司严苛防火墙后面打洞失败，流量绕一圈日本或新加坡的官方 DERP 回来，SSH 敲字都会卡顿。

解决办法也很成熟：拿一台国内便宜轻量云（哪怕 3M/5M 带宽），跑一个 Docker 版的私有 **DERP 中继节点**（或者直接搭 Headscale），把打洞失败时的兜底链路拉回国内，延迟立刻压到 30ms 以内。

**Cloudflare Tunnel 的最大痛点则是国内晚高峰链路和条款限制**。免费版默认走美国或绕路节点，开个 Alist 后台、管理面板或者个人笔记非常够用，但如果拿它来串流 Jellyfin 里的 4K 蓝光电影，既卡顿又有触发风控封号的风险。

## 部署速查

### 1. Tailscale 顺手把家里整段局域网带出来

在家里常开的 Linux 机器或软路由上装好 Tailscale，加上子网路由参数，不用给家里每台打印机、光猫、摄像头都装客户端，出门直接访问 `192.168.x.x`：

```bash
# 开启内核转发
echo 'net.ipv4.ip_forward = 1' | sudo tee -a /etc/sysctl.conf
sudo sysctl -p

# 宣告家里局域网段（按实际网段修改）
sudo tailscale up --advertise-routes=192.168.1.0/24 --accept-routes
```

执行完去 Tailscale 网页后台把这台机器的 `Subnet routes` 开关点开，顺手把 `Disable key expiry` 打开，省得半年后密钥过期连不回家。

### 2. Cloudflare Tunnel 必须配 Access 防裸奔

在 Cloudflare Zero Trust 后台建好 Tunnel、把 `cloudflared` 跑起来之后，千万别直接把 PVE 面板或 Docker 管理页裸露在公网上。去 **Access -> Applications** 里给这个域名套一层身份策略（最简单的是邮箱一次性验证码 OTP，或者绑定 GitHub 登录）。这样就算别人扫到了你的二级域名，连登录框都看不到，直接被 CF 挡在边缘。

## 最终怎么选

其实这两者完全不冲突，大多数 Homelab 玩家都是**同时装**：
- **自己用**（SSH 运维、远程桌面、挂载 SMB 盘，或者回家看高码率影音）：全走 **Tailscale**，点对点直连既快又隐蔽。
- **给别人看或临时在公共电脑访问**（给朋友分享相册、公开状态页，或者在没装客户端的电脑上查笔记）：走 **Cloudflare Tunnel**，发个网址加验证就能开。
