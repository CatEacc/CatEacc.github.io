---
title: "Linux VPS 底层内核调优与安全加固指南（BBR + 防 OOM + 封 TCP 25 + 防打崩）"
date: 2026-12-31T17:40:00+08:00
categories: ["折腾实战"]
tags: ["代理搭建", "运维基础"]
description: "新买海外 Linux VPS 10 秒跑完的底层调优方案：按物理内存分档开启 BBR+fq 防 OOM、补 1GB Swap、持久化封禁出站 TCP 25、零重启防御 CVE-2026-157840（ConfusedTCP）、Hyper-V GRO 修复及改前快照无损回滚。"
tagline: "拒绝无脑抄 64M 大缓冲模板，按内存分档调优，改前自动留快照支持随时回滚。"
cover: "/covers/posts/vps-linux-tuning-guide.jpg"
---

新买一台海外 VPS 后，很多人习惯在网上随便搜一段 BBR 优化脚本直接跑，结果 512M 小鸡套了 64M/128M 大缓冲直接 OOM 死机，或者重启后配置被云厂商默认文件覆盖，甚至连原厂参数长什么样都找不回来。

[`CatEacc/vps-linux-tuning`](https://github.com/CatEacc/vps-linux-tuning) 把生产环境里真正有用的底层调优、安全底线和无损回滚打包成了一个纯 Shell 脚本，适用 Debian 11/12/13 和 Ubuntu 20.04/22.04/24.04（AMD64 / ARM64），改前先留原厂快照，10 秒跑完。

![vps-linux-tuning 底层内核调优菜单实拍](/previews/tuning_preview.png)

---

## 一、一行命令启动（3 步跑完，改坏能秒还原）

在 VPS 的 SSH 终端里直接运行：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-linux-tuning/main/tune.sh)
```

也可以跳过交互菜单，用命令行参数直达对应功能：

```bash
# 只读系统体检（零修改，先看当前状态）
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-linux-tuning/main/tune.sh) 3

# 一键全套底层调优（改前自动存快照）
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-linux-tuning/main/tune.sh) 1

# Hyper-V 虚拟化专项排查与 GRO 修复
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-linux-tuning/main/tune.sh) 2

# 一键无损回滚到原厂快照
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-linux-tuning/main/tune.sh) 4
```

如果用的是 `Claude Code`、`Codex` 或 `Antigravity`，也可以直接装 Skill 让 AI 帮着先体检再调优：

```bash
npx skills add CatEacc/vps-linux-tuning
```

---

## 二、菜单 `[1]` 到底改了什么？

1. **改前原厂快照（`/var/backups/vps-linux-tuning`）**：动任何内核参数、日志配置或防火墙之前，先备份原始文件；后续随时跑菜单 `[4]` 就能恢复原样。
2. **按物理内存分档设置 TCP 缓冲 + 开启 `BBR + fq`**：
   - 自动读取本机物理内存，把 512M、1G 和 2G+ 机器分成三档写入安全的 `rmem_max` / `wmem_max` 与 `conntrack` 上限，避免小内存机在高并发下被大缓冲直接撑爆 OOM；
   - 配置写进字典序垫底的 `/etc/sysctl.d/99-zzz-network-tuning.conf`，防止重启时被系统自带的 `/usr/lib/sysctl.d/99-sysctl.conf` 覆盖；
   - 自动关闭 `net.mptcp.enabled = 0`，收缩 Linux IPv4 MPTCP 攻击面。
3. **1GB Swap 气囊 + 日志收敛**：
   - 磁盘空间充足时自动创建 1GB `/swapfile` 并带 `nofail` 写入 `fstab`；
   - 通过 drop-in 把 `systemd-journald` 日志锁在 50M，防止跑久了把小硬盘写满。
4. **主机层持久化封禁出站 `TCP 25`**：
   - 用独立 `nftables` 表（`smtp_guard`）和 systemd 服务永久拦死明文出站 TCP 25，避免机器被滥用发垃圾邮件导致商家直接删机或 IP 进黑名单；正常的加密发信端口 `465`、`587` 和 `993` 不受影响。
5. **双栈主机零重启防御 `CVE-2026-157840`（ConfusedTCP）**：
   - 自动为双栈主机挂载 `nftables` 规则拦截恶意构造包导致的内核崩溃，无需重启宿主机，同样支持菜单 `[4]` 一键回滚。
6. **Fail2ban SSH 防爆破**：
   - 自动探测当前真实 SSH 端口，并把你此刻登录的来源 IP 写入 `ignoreip`，防止误把自己关在门外。

---

## 三、菜单 `[2]`：Hyper-V 虚拟化机专项排查

不少冷门 VPS 或驻地住宅家宽跑在 Windows Hyper-V 宿主机上，常见两个坑：
- **网卡 `GRO` 合包异常**：导致跨洋代理吞吐骤降或莫名跳 Ping，菜单 `[2]` 会持久化关闭默认网卡的 GRO；
- **`hv_balloon` 动态内存回收**：超售母鸡会周期性把虚拟机内存抽走引发卡顿甚至 OOM，菜单 `[2]` 会检测是否加载该模块并给出处理方案。

---

## 四、配套的 4 个独立实用子脚本

除了主菜单 `tune.sh`，仓库 `scripts/` 目录下还放了 4 个常用运维小工具，按需单跑即可：

| 子脚本 | 用途 | 适用场景 |
| :--- | :--- | :--- |
| `scripts/sni-check.sh` | 9 大地区非 CF REALITY SNI 并发测速与四重体检 | 给目标机实测挑最低延迟的合规 REALITY 伪装域名 |
| `scripts/block-bt.sh` | 主机层屏蔽 BT 流量 | 防 BT 下载吃版权投诉（DMCA）导致停机 |
| `scripts/ssh-alert.sh` | SSH 登录实时告警 | 服务器有人登录时推送通知 |
| `scripts/argo-rescue.sh` | Cloudflare Argo 隧道救活 | IP 被墙或无独立公网端口的 NAT 机应急救活 |

> 每日更新的 9 大地区 REALITY SNI 存活看板可直接查看 [`docs/SNI_STATUS.md`](https://github.com/CatEacc/vps-linux-tuning/blob/main/docs/SNI_STATUS.md)。

---

## 五、配套站内指南

- 底层代理手动配置：[Xray-core & 3x-ui 底层手动运维手册](/posts/xray-manual-runbook/) · [sing-box v1.14+ 手动运维与避坑手册](/posts/singbox-manual-runbook/)
- IP 被墙优选救砖：[Cloudflare 优选救砖、REALITY 偷自己与实战排障手册](/posts/cloudflare-opt-and-troubleshoot/)
- 客户端防漏验收：[100 分网页防漏在线自检](/check.html)
