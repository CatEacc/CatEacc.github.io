---
title: "Xray & 3x-ui 生产级一键脚本：后量子加密、优选非 CF SNI 与 25MB 无面板双模式"
date: 2026-12-16T20:15:00+08:00
categories: ["折腾实战"]
tags: ["Xray", "一键脚本", "REALITY"]
description: "CatEacc 维护的 Xray-core v26 与 3x-ui 一键安装脚本，支持 REALITY、后量子 VLESS Encryption、XHTTP、Hy2 与 48 站非 CF 优选 SNI，附装完连不上 30 秒排障与常用管理速查。"
---

GitHub 地址：[https://github.com/CatEacc/vps-xray-runbook](https://github.com/CatEacc/vps-xray-runbook)

## 特点

- 快速安装（15 秒完成）、纯明文 Shell + Python 可审计
- 无面板模式仅占 ~25MB 内存，3x-ui 面板默认锁死本地 `127.0.0.1`
- 自动化 TLS（Caddy 自动签证书回落 8443 与自有域名 HTTPS 订阅）
- 屏蔽 BT、双层默认封禁出站 `TCP 25` 防垃圾邮件拖黑 IP
- 一键添加 VLESS-REALITY（默认）、Shadowsocks 2022、VLESS-(WS/XHTTP)-TLS、VLESS Encryption 后量子零 TLS、Hysteria 2 端口跳跃
- 内置 48 站非 CF 优选 SNI 池（[每日巡检看板](https://github.com/CatEacc/vps-xray-runbook/blob/main/SNI_STATUS.md)）
- 一键启用 `BBRv1 + fq` 与按内存分档防 OOM 缓冲
- 支持 Claude Code / Codex 一键自动部署（`npx skills add CatEacc/vps-xray-runbook`）

> **懒得自己买机房 + 搭中转 + 维护？** 如果只是为了稳用 Claude / ChatGPT / TikTok，可以直接看我们自营的 [LooriHost 原生双 ISP 住宅家宽](/residential.html)（美国 ATT / Verizon & 台湾 HiNet + DMIT CN2 GIA 双线主备），开箱即用，实测与报价私信 [@yuanshenSHBot](https://t.me/yuanshenSHBot)。

## 安装

无面板纯原生 JSON（推荐，常驻 ~25MB，零额外依赖）：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/pure.sh)
```

3x-ui 面板版（面板默认锁死 `127.0.0.1`，仅允许 SSH 隧道访问）：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-xray-runbook/main/setup.sh)
```

## 常用管理与文件位置

| 操作 | 命令 / 路径 |
| --- | --- |
| 再次呼出交互菜单 | 重新执行上方一键命令即可（幂等不覆盖已有节点） |
| 查看 Xray 运行状态 | `systemctl status xray`（3x-ui 版用 `systemctl status x-ui`） |
| 查看实时日志 | `journalctl -u xray -f -n 50` |
| 重启服务 | `systemctl restart xray` |
| 核心配置目录 | 无面板版 `/usr/local/etc/xray/config.json`；3x-ui 版 `/etc/x-ui/x-ui.db` |

## 装完连不上？30 秒自查

1. **检查云厂商外部防火墙（安全组）**：甲骨文、AWS、阿里云、腾讯云等后台默认拦截大部分端口，必须先在控制台放行你选的 TCP 端口（和 Hy2 UDP 端口）。
2. **测端口通不通**：打开 `https://tcp.ping.pe/` 输入 `你的IP:端口`。如果国内全红、海外全绿，说明端口被墙或运营商拦截，换端口重跑即可。
3. **检查客户端内核版本**：脚本默认装最新 Xray-core v26（支持后量子加密与 XHTTP），如果旧版 v2rayN / Shadowrocket / FlClash 连不上，先把客户端更新到最新版。
4. **查出口与防泄露**：连上后跑一次本站 [100 分网络防泄漏在线自检](/check.html)，确认 IP、DNS、WebRTC 和时区没有穿帮。

## 自建机房参考

长期自用、晚高峰实测稳定的两家主力机房（链接含 AFF，官网同价）：

- [BandwagonHost 搬瓦工](https://bandwagonhost.com/aff.php?aff=86554)（CN2 GIA / KiwiVM 30 秒重装 Debian 12）
- [DMIT](https://www.dmit.io/aff.php?aff=27495)（美西 / 亚太三网优化，晚高峰低抖动）

---

**下一步阅读**：
- 新手从零跟着点：[Xray 一键搭建保姆图文教程](/posts/xray-beginner-guide/)
- 想做中转 + 家宽 0 漂移：[中转机 + 家宽落地双线主备架构](/posts/relay-residential-zero-drift/)
- 选线路防超售：[三网线路怎么选（CN2 GIA / 9929 / CMIN2 / 4837）](/posts/three-network-routes/)
