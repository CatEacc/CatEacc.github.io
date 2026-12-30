---
title: "sing-box 极简一键脚本（256M 小鸡专用）：仅占 20MB、REALITY 与 Hy2 端口跳跃"
date: 2026-12-12T17:40:00+08:00
categories: ["折腾实战"]
tags: ["sing-box", "一键脚本", "Hysteria2"]
description: "sing-box v1.14+ 零弃用语法一键安装与管理脚本，常驻仅 20MB 内存，支持 REALITY、Hysteria 2 端口跳跃与 LXC/NAT 小鸡，附装完连不上 30 秒排障与常用管理速查。"
---

GitHub 地址：[https://github.com/CatEacc/vps-singbox-runbook](https://github.com/CatEacc/vps-singbox-runbook)

## 特点

- 快速安装（15 秒完成），零弃用语法（原生适配 sing-box v1.14+）
- 无面板单二进制仅占 ~20MB 内存，256MB / 512MB / LXC / NAT 小鸡稳跑不炸
- 屏蔽 BT、双层默认封禁出站 `TCP 25` 防发信封机
- 一键添加 VLESS-REALITY Vision（默认）
- 一键添加 Hysteria 2（自动配 `20000-50000` nftables 端口跳跃 + 火蜥蜴混淆 + `pinSHA256`）
- 一键添加 CF CDN 四段企业 IP 优选与同端口 1-50 多用户住宅代理分流
- 一键输出通用链接、二维码、Clash YAML 与 Loon 原生配置

> **懒得自己买机房 + 搭中转 + 维护？** 如果只是为了稳用 Claude / ChatGPT / TikTok，可以直接看我们自营的 [LooriHost 原生双 ISP 住宅家宽](/residential.html)（美国 ATT / Verizon & 台湾 HiNet + DMIT CN2 GIA 双线主备），开箱即用，实测与报价私信 [@yuanshenSHBot](https://t.me/yuanshenSHBot)。

## 安装

交互菜单版（含 7 大模式）：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/singbox.sh)
```

一行无交互极速部署 REALITY：

```bash
AUTO_YES=1 MODE=1 PORT=443 bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/singbox.sh)
```

## 常用管理与文件位置

| 操作 | 命令 / 路径 |
| --- | --- |
| 再次呼出交互菜单 | 重新执行上方一键命令即可 |
| 查看运行状态 | `systemctl status sing-box` |
| 查看实时日志 | `journalctl -u sing-box -f -n 50` |
| 重启服务 | `systemctl restart sing-box` |
| 核心配置文件 | `/etc/sing-box/config.json` |

## 装完连不上？30 秒自查

1. **检查云厂商安全组防火墙**：确保控制台放行了你的 TCP 端口；如果开了 Hysteria 2 端口跳跃，还要放行对应的 UDP 端口段（默认 `20000-50000`）。
2. **测端口通不通**：打开 `https://tcp.ping.pe/` 测 TCP 端口；如果当地运营商干扰海外 UDP（如部分省份宽带或校园网），直接切回同机部署的 **VLESS-REALITY** 节点。
3. **检查客户端版本**：请把 FlClash / Clash Party / Shadowrocket / v2rayN 升级到支持 sing-box v1.14 与 Hysteria 2 的最新版。
4. **查防泄露**：配完节点后跑一次本站 [100 分网络防泄漏在线自检](/check.html)，确认出口 IP、DNS、WebRTC 和时区无泄露。

---

**下一步阅读**：
- 新手从零跟着点：[256M 小鸡 sing-box 一键搭建保姆图文教程](/posts/singbox-beginner-guide/)
- 看懂 Hy2 底层机制：[Hysteria 2 深度拆解（Brutal / 0-RTT / 端口跳跃 + BBRv1 vs BBRv3）](/posts/hysteria2-deep-dive/)
- 选协议不踩坑：[线路与协议扫盲（直连 / 中转 / 专线与协议选型）](/posts/protocols-and-lines-guide/)
