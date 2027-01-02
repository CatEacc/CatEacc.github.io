---
title: "常见代理协议与线路扫盲"
date: 2026-12-14T22:07:00+08:00
categories: ["技术科普"]
tags: ["网络协议", "线路", "代理搭建"]
description: "一文分清直连、公网中转与 IPLC/IEPL 专线（拆穿低价假专线），对比 SS2022 / VLESS-REALITY / XHTTP / VLESS Encryption 后量子加密 / Hysteria 2 适用场景与选 SNI 避坑。"
tagline: "一张表理清直连、中转、专线以及 REALITY 与 Hysteria 2 的真实差别。"
cover: "/covers/posts/protocols-and-lines-guide.jpg"
---

挑代理线路或自己搭 VPS 时，满屏都是 IPLC、IEPL、REALITY、XHTTP、VLESS Encryption、Hysteria 2 这些词。把“走什么路”和“用什么协议”两件事拆开看，基本就不会被营销话术绕进去。

## 一、线路类型：你的流量怎么出国？

1. **直连**：`你的设备 -> 本地运营商公网 -> 过 GFW -> 海外服务器`
   结构最简单、成本最低，体验高度依赖本地宽带和晚高峰公网拥堵情况。适合自建优化线路 VPS（比如搬瓦工、DMIT），协议必须选抗检测强的。
2. **公网中转**：`你的设备 -> 前置优化中转机 -> 加密隧道 -> 海外落地机`
   入口可以选晚高峰不丢包的优化线路，就算入口波动也能秒切备用入口，不惊动后端珍贵的原生住宅家宽 IP（比如美国 AT&T / Verizon 或台湾 HiNet）。
3. **专线（IPLC / IEPL）**：`你的设备 -> 国内入口 -> 政企专线（不过公网 GFW）-> 海外落地`
   IPLC 是物理专线，IEPL 是虚拟专线，用起来差别不大，都是低延迟、不受公网 QoS 干扰。唯一硬伤是**真专线批发带宽极贵**。看到月付十几二十块、送几百 G 流量还标着“IPLC 专线”的套餐直接跳过。深港真专线按 Mbps 批发都要几百上千一个月，低价“专线”基本都是普通公网中转换了个名字。

## 二、协议演进与选型速查

- **SS / SSR / VMess / Trojan（老一代协议）**：裸直连极易被深度包检测（DPI）识别封端口；但在不过墙的专线或加密隧道内网转发场景里，**Shadowsocks 2022** 因为开销极低，延迟表现依然很好。
- **VLESS + REALITY（Vision / XHTTP，自建直连主力）**：直接借用真实海外大站的 TLS 1.3 指纹，免买域名和证书，目前直连抗检测与稳定性综合最均衡。
  - **避坑提醒**：很多旧教程让你随便填微软、苹果官网当 SNI，但这两个站有国内 CDN，选它们做伪装站是大坑。正确选法是同区域、非 CF、无国内 CDN、支持 TLS 1.3 + H2 的海外大站（我们每日自动巡检维护在 [48 站非 CF 优选 SNI 实时看板](https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md)）。
  - 如果需要过 Cloudflare CDN 救活或隐身机房 IP，则选 **VLESS + XHTTP + TLS**（配合 `mode: packet-up` 兼容性最稳）。
- **VLESS Encryption（Xray v26 后量子零 TLS 加密）**：rprx 在 Xray-core 新版中推出的原生无 TLS 加密方案（基于 `X25519 + ML-KEM-768` 后量子密钥交换，支持 0-RTT），彻底告别老式裸明文 VLESS。在专线、隧道转发和防长期抓包留存场景里，零 TLS 额外开销且极轻量。
- **Hysteria 2（烂网丢包救星）**：基于 QUIC/UDP，靠 Brutal 固定速率补偿和端口跳跃硬扛高丢包，晚高峰看 4K 和下大文件很猛。短板是部分省份（比如福建等地区）或部分校园网会对海外 UDP 流量做定向干扰，出现延迟正常但间歇性断流。

| 使用场景 | 推荐协议 | 原因 |
| --- | --- | --- |
| 自建直连日常主力 | VLESS + REALITY（Vision / XHTTP） | 抗检测强、免域名证书、基于 TCP 不怕限 UDP |
| 地区严查 UDP / 追求长期稳 | VLESS + REALITY | 完全避开 UDP QoS，指纹特征极低 |
| 晚高峰丢包 / 大流量下载 | Hysteria 2（配端口跳跃） | UDP + Brutal 抗丢包极强（需当地不限 UDP） |
| 专线 / 隧道内网转发 | Shadowsocks 2022 / VLESS Encryption | 不过墙，无多余 TLS 握手开销，延迟最低 |

**没有哪一个单一协议能包打所有网络环境**，最稳妥的自建方案是 **TCP（VLESS + REALITY）+ UDP（Hysteria 2）双协议共存**。自己搭 VPS 可以直接跑我们的开源一键脚本：[`vps-xray-runbook`](https://github.com/CatEacc/vps-xray-runbook) 或 [`vps-singbox-runbook`](https://github.com/CatEacc/vps-singbox-runbook)。
