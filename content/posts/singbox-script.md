---
title: "最好用的 sing-box 一键安装脚本（~20MB 极简）"
date: 2026-12-20T01:50:00+08:00
tags: ["sing-box", "一键脚本", "Hysteria2"]
description: "sing-box v1.14+ 零弃用语法一键安装与管理脚本，常驻仅 20MB 内存，支持 REALITY、Hysteria2 端口跳跃与 LXC/NAT 小鸡。"
---

GitHub 地址：[https://github.com/CatEacc/vps-singbox-runbook](https://github.com/CatEacc/vps-singbox-runbook)

## 特点

- 快速安装（15 秒完成），零弃用语法（sing-box v1.14+）
- 无面板单二进制仅占 ~20MB 内存，256M / 512M / LXC / NAT 小鸡友好
- 屏蔽 BT、双层默认封禁出站 `TCP 25`
- 一键添加 VLESS-REALITY Vision（默认）
- 一键添加 Hysteria 2（`20000-50000` 端口跳跃 + 火蜥蜴混淆 + `pinSHA256`）
- 一键添加 CF CDN 四段企业 IP 优选与同端口 1-50 多用户住宅代理分流
- 一键输出通用链接、二维码、Clash YAML 与 Loon 原生配置

## 安装

交互菜单版（含 7 大模式）：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/singbox.sh)
```

一行无交互极速部署 REALITY：

```bash
AUTO_YES=1 MODE=1 PORT=443 bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-singbox-runbook/main/singbox.sh)
```

配完节点后，建议跑一次 [100 分网络防泄漏在线自检](/check.html) 确认出口和时区无泄露。
