---
title: "Windows Sandbox 隔离国产流氓软件实战：一行配置实现随用随毁"
date: 2026-12-28T17:15:00+08:00
categories: ["折腾实战"]
tags: ["折腾", "Windows", "沙箱", "安全隔离", "ZeroLeak"]
tagline: "不想让某些刚需软件在宿主机后台扫盘驻留？用 Windows 自带沙箱写一份 .wsb 配置，关窗即毁。"
description: "利用 Windows 10/11 专业版内置的 Windows Sandbox，通过 .wsb 配置文件实现目录只读映射、开机自动启动与彻底阅后即焚，避免宿主机被后台进程和注册表垃圾污染。"
cover: "/cover-prism.png"
---

用 Windows 办公和日常娱乐，最头疼的一件事是绕不开某些刚需软件（比如特定网盘客户端或者银行安全控件）。装进宿主机吧，后台偷偷常驻三四个自启服务，还往注册表和 C 盘塞满缓存；不装吧，文件又下不下来、活没法干。

如果你用的是 **Windows 10 / 11 专业版或企业版**，其实不用专门去装庞大的 VMware，系统自带的 **Windows Sandbox（Windows 沙箱）** 就是对付这类软件最顺手的隔离工具：几秒钟冷启动一个全新纯净的 Windows 桌面，用完直接点右上角叉号关闭，里面所有文件、注册表和后台进程当场灰飞烟灭，宿主机干干净净。

## 第一步：打开系统自带的沙箱功能

确保主板 BIOS 里已经开启虚拟化（Intel VT-x / AMD-V），然后以管理员身份打开 PowerShell，执行一行命令启用并重启：

```powershell
Enable-WindowsOptionalFeature -FeatureName "Containers-DisposableClientVM" -All -Online
```

重启后，在开始菜单直接搜 `Windows Sandbox` 就能打开一个默认空白沙箱。

## 进阶玩法：用 `.wsb` 配置文件实现“开箱即用”

默认空白沙箱有个小麻烦：每次关掉重开，里面的软件都要重新下载安装，太浪费时间。

微软给沙箱留了一个极好用的配置入口——**`.wsb` 文件**。你只需要在宿主机建一个专门放绿色版/便携版软件的文件夹（比如 `D:\SandboxApps`），再写一个十几行的 XML 配置文件，双击就能把宿主机目录映射进沙箱里直接运行，同时锁死它对宿主机其他磁盘的访问权限。

在桌面新建一个文本文件，改名为 `IsolatedWork.wsb`，填入下面内容：

```xml
<Configuration>
  <VGpu>Enable</VGpu>
  <Networking>Enable</Networking>
  <AudioInput>Disable</AudioInput>
  <VideoInput>Disable</VideoInput>
  <ProtectedClient>Enable</ProtectedClient>
  <ClipboardRedirection>Enable</ClipboardRedirection>
  <MemoryInMB>4096</MemoryInMB>
  <MappedFolders>
    <MappedFolder>
      <HostFolder>D:\SandboxApps</HostFolder>
      <SandboxFolder>C:\Users\WDAGUtilityAccount\Desktop\Apps</SandboxFolder>
      <ReadOnly>true</ReadOnly>
    </MappedFolder>
    <MappedFolder>
      <HostFolder>D:\SandboxTransfer</HostFolder>
      <SandboxFolder>C:\Users\WDAGUtilityAccount\Desktop\Transfer</SandboxFolder>
      <ReadOnly>false</ReadOnly>
    </MappedFolder>
  </MappedFolders>
</Configuration>
```

这套配置里有几个很实用的安全细节：

- **`ReadOnly` 分层隔离**：放软件本体的 `D:\SandboxApps` 设为 `true`（只读），就算沙箱里的软件发疯也改不了你的宿主机安装包；专门建一个空文件夹 `D:\SandboxTransfer` 设为 `false`（可写），只用来中转你要拷出来的文件，宿主机 C 盘和个人文档目录在沙箱里完全不可见。
- **禁掉麦克风和摄像头**：`<AudioInput>Disable</AudioInput>` 和 `<VideoInput>Disable</VideoInput>` 物理级切断音视频采集权限。
- **`ProtectedClient` 加固**：开启后沙箱会跑在更严格的 AppContainer 边界内，进一步收紧宿主机与沙箱的交互面。

## 跟 `ZeroLeak` 防封沙箱有什么区别

经常有同学问：既然 Windows 自带沙箱这么好用，那平时跑 Claude、ChatGPT 这类严格查 IP 和时区指纹的海外 AI 账号，能不能直接拿 Windows Sandbox 代替专门的隔离沙箱？

两者的侧重点完全不同：

- **Windows Sandbox 擅长防“本地污染”**：核心解决的是国产软件后台扫盘和留垃圾，也适合测试来路不明的 EXE 文件。但它的网络默认直接桥接宿主机网卡，宿主机代理抽风、DNS 泄漏或者 IPv6 直连时，沙箱里的流量照样跟着裸奔出去。
- **跨境与 AI 防封隔离（如 `ZeroLeak` 的 Docker 物理断网锁）擅长防“网络与指纹泄漏”**：把容器默认网关直接删掉，所有流量物理级锁死在指定住宅出口代理上，同时独立锁定时区、语言和浏览器环境，哪怕宿主机代理重启也不会漏出一字节国内流量。

把这两套工具各司其职地配好：流氓软件和可疑安装包丢进 Windows Sandbox 随用随毁，高价值海外账号放进独立网络隔离环境，一台主力 Windows 电脑用上三年依然清爽如新。
