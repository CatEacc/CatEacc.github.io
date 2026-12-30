---
title: "NAS 与服务器防断电：Linux 下用 NUT 接 UPS 自动关机实战"
date: 2026-12-27T18:20:00+08:00
categories: ["折腾实战"]
tags: ["折腾", "Linux", "UPS", "NAS", "Homelab"]
tagline: "家里突然跳闸最怕机械硬盘掉盘坏阵列，用 NUT 给 Debian / PVE 接上 UPS 实现自动安全关机。"
description: "实操在 Debian / Proxmox VE 上部署 NUT（Network UPS Tools）监控带 USB 通信口的 UPS，实现停电自动优雅关机与多台内网机器联动下电。"
cover: "/cover-scripts.png"
---

在家组 Homelab 或 NAS，最让人头疼的隐患是某个夏天晚上空调跳闸或者小区临时检修，正在狂写的机械硬盘和 ZFS 阵列瞬间断电。运气好只是丢几条日志，运气差直接文件系统损坏甚至磁头划伤盘片。

买一台三五百块钱的离线式或在线互动式 UPS（比如山特 TG-BOX 850、APC BK650M2-CH）只是第一步。如果只把电源线插上去、不接通信线，停电十几分钟电池耗尽后照样是硬断电。真正靠谱的做法是把 UPS 的 USB 通信口插到 Linux 宿主机上，用 **NUT（Network UPS Tools）** 监听电池状态，电量降到阈值前自动执行安全关机。

## 选 UPS 时先确认一件事

买之前看一眼商品详情页：必须带 **USB-B 或 RJ45 转 USB 的通信口**（支持标准 HID UPS 协议）。只带纯电源插座、没有任何数据口的入门款，没法通知系统关机，顶多让你人在家时手动点关机。

把 USB 线插上 Debian 或 Proxmox VE 宿主机后，先敲一条命令确认系统认出了设备：

```bash
lsusb
# 通常会看到类似记录：
# Bus 001 Device 003: ID 0463:ffff MGE UPS Systems UPS (山特常见 ID)
# 或 ID 051d:0002 American Power Conversion Uninterruptible Power Supply (APC)
```

## 安装与核心配置（Debian / PVE）

直接从官方源安装 NUT：

```bash
sudo apt update
sudo apt install nut -y
```

NUT 的配置文件全在 `/etc/nut/` 目录下，核心只改四个文件：

### 1. 指定运行模式（`/etc/nut/nut.conf`）

单机用写 `standalone`；如果这台机器连着 UPS，还要顺带通知局域网里另外几台机器（如群晖、旁路由）一起关机，就改成 `netserver`：

```ini
MODE=netserver
```

### 2. 配置驱动（`/etc/nut/ups.conf`）

大多数主流 USB UPS 通用 `usbhid-ups` 驱动：

```ini
[myups]
    driver = usbhid-ups
    port = auto
    desc = "Home Rack UPS"
```

写完别直接手动 `upsdrvctl start`（在 Debian 12/13 的 NUT 2.8+ 下，手启容易和 systemd 托管进程抢占 USB 句柄），等后面配完账号直接交给 `systemd` 统一拉起。

### 3. 设置监听与账号（`/etc/nut/upsd.conf` 与 `upsd.users`）

在 `/etc/nut/upsd.conf` 里放开监听：

```ini
LISTEN 127.0.0.1 3493
LISTEN 0.0.0.0 3493
```

在 `/etc/nut/upsd.users` 里建一个主控账号和一个从机只读账号：

```ini
[admin]
    password = ChangeMeStrongPass1
    actions = SET
    instcmds = ALL
    upsmon master

[slave]
    password = ChangeMeSlavePass2
    upsmon slave
```

### 4. 配置关机触发（`/etc/nut/upsmon.conf`）

把监控目标和关机命令写进 `/etc/nut/upsmon.conf`：

```ini
MONITOR myups@localhost 1 admin ChangeMeStrongPass1 master
SHUTDOWNCMD "/sbin/shutdown -h +0"
POWERDOWNFLAG /etc/killpower
```

通过 systemd 按顺序重启驱动与监控服务，再查一眼实时数据：

```bash
sudo systemctl restart nut-driver.target nut-server nut-client
upsc myups@localhost
```

终端里如果吐出 `battery.charge: 100`、`ups.status: OL`（Online 市电正常）、`ups.load: 18` 等字段，通信就彻底打通了。

## 实战里的三个防翻车细节

1. **别等电池耗干才关机**：默认 `LB`（Low Battery）往往要等电量跌到 20% 甚至 10% 才触发。铅酸电池深度放电非常伤寿命，而且如果你宿主机里跑了好几台虚拟机，优雅关机本身就要耗时两三分钟。可以在 `ups.conf` 里加一行 `override.battery.charge.low = 40`，停电掉到 40% 就果断下电。
2. **来电自动开机要在 BIOS 里配好**：停电关机容易，来电后如果人不在家，服务器起不来一样干瞪眼。进主板 BIOS 的 Power Management，把 **Restore AC Power Loss** 改成 `Power On`（注意：不要只靠 BIOS，还要确保 UPS 电池耗尽前系统关机后，UPS 自身也能按序断电再随市电恢复供电，否则主板一直有电不会触发冷启动）。
3. **每半年手动拔一次插头实测**：UPS 里的铅酸蓄电池一般 2 到 3 年就会衰减鼓包，平时插着市电仪表盘永远显示 100%，真停电时可能撑不到 30 秒就掉压。每隔半年找个业务空闲时段，亲自拔掉 UPS 市电插头测一次自动关机流程，心里才有底。
