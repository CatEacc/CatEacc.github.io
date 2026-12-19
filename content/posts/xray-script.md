---
title: "最好用的 Xray & 3x-ui 一键安装脚本"
date: 2026-12-20T02:00:00+08:00
tags: ["Xray", "一键脚本", "REALITY"]
description: "CatEacc 维护的 Xray-core v26 与 3x-ui 一键安装脚本，支持 REALITY、后量子 VLESS Encryption、Hy2 与 48 站非 CF 优选 SNI。"
---

GitHub 地址：[https://github.com/CatEacc/vps-xray-runbook](https://github.com/CatEacc/vps-xray-runbook)

## 特点

- 快速安装（15 秒完成）、纯明文 Shell + Python 可审计
- 无面板模式仅占 25MB 内存，3x-ui 面板默认锁死本地 `127.0.0.1`
- 自动化 TLS（Caddy 自动签证书回落 8443 & 自有域名 HTTPS 订阅）
- 屏蔽 BT、双层默认封禁出站 `TCP 25` 防拖黑 IP
- 一键添加 VLESS-REALITY（默认）、Shadowsocks 2022、VLESS-(WS/XHTTP)-TLS、VLESS Encryption 后量子零 TLS、Hysteria 2 端口跳跃
- 内置 48 站非 CF 优选 SNI 池（[每日巡检看板](https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md)）
- 一键启用 BBR + fq 与小内存防 OOM 分档缓冲
- 支持 Claude Code / Codex 一键自动部署（`npx skills add CatEacc/vps-xray-runbook`）

## 安装

无面板纯原生 JSON（推荐，常驻 ~25MB）：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/pure.sh)
```

3x-ui 面板版（面板默认锁死 `127.0.0.1`，仅 SSH 隧道访问）：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/setup.sh)
```

## 自建机房参考

长期自用、晚高峰实测稳定的两家主力机房（链接含 AFF，官网同价）：

- [BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)（CN2 GIA / KiwiVM 30 秒重装 Debian 12）
- [DMIT](https://www.dmit.io/aff.php?aff=27495)（美西 / 亚太三网顶级优化，晚高峰低抖动）

如果只是为了稳定用 Claude / ChatGPT / TikTok、不想自己买机房 + 搭中转 + 维护，直接看下方 **LooriHost 原生双 ISP 家宽** 省心省力。
