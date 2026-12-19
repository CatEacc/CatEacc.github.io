---
title: "怎么分辨真双 ISP 住宅家宽和机房广播假家宽？"
date: 2026-12-20T01:20:00+08:00
tags: ["家宽", "IP体检", "AI防封"]
description: "拒绝 0-100 玄学纯净度假打分，用 ASN 类型、Company 类型、RIR RDAP 与 PTR 反向解析一眼辨清真双 ISP 住宅家宽。"
---

市面上标着“双 ISP 原生家宽”的商家很多，不少只是把机房段或者租来的 IP 广播到某个地区，再拿国内小站的“0~100 纯净度假打分”截图糊弄人。要辨真假，只看 4 个客观原始字段：

## 1. 看 `asn.type` 和 `company.type` 是不是双 `isp`

用 `ipapi.is` 或 `IPinfo` 查出口 IP：真正的原生双 ISP 住宅宽带（如美国 AT&T AS7018、Verizon AS701、台湾中华电信 HiNet AS3462），**ASN 类型和公司类型必须同时是 `isp`**，并且 `is_datacenter: false`。如果有一个显示 `hosting`，那基本就是机房托管段。

## 2. 看 RIR RDAP 注册归属与地理位置是否一致

广播 IP 最容易露馅的地方是：定位库显示在美国洛杉矶，但一查 ARIN / APNIC / RIPE 的 RDAP 原始注册信息，归属主体却是一家不知名的小型主机商。

## 3. 看 DoH PTR 反向解析记录

真实的宽带运营商 IP 往往带有规律的宽带接入 PTR 记录（例如 `*.lightspeed.*.sbcglobal.net`、`*.hinet-ip.hinet.net`），而机房 IP 往往没有 PTR 或直接指向某 IDC 域名。

## 4. 一键多库交叉验证

别只信单个免费 API，直接跑开源脚本一行就能查清 6 大数据库原始字段：

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/CatEacc/vps-ip-check/main/check.sh) --ip
```
