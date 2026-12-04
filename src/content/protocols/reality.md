---
title: "REALITY 技术基础说明"
description: "REALITY 是 Xray 项目提出的传输层安全方案，需要内核与订阅配置同时支持。本页说明用途与确认要点。"
pubDate: 2026-12-04
faq:
  - { q: "REALITY 能保证连接永远可用吗？", a: "不能。任何技术都无法保证长期可用，线路、服务端配置和网络环境都会影响结果。" }
  - { q: "怎么确认订阅用了 REALITY？", a: "在客户端节点详情中查看传输安全字段，或直接向品牌客服确认。" }
related:
  - { title: "REALITY 适合什么需求", href: "/articles/reality-use-cases/" }
  - { title: "VLESS 协议", href: "/protocols/vless/" }
sources:
  - "REALITY 项目公开说明所述的通用特性"
---

REALITY 是用于替代传统 TLS 部署方式的一种传输层安全方案，常与 VLESS 组合。服务端借用真实存在站点的 TLS 握手特征，不需要自行为代理域名部署证书。

## 使用条件

1. 服务端按 REALITY 方式部署。
2. 客户端内核支持 REALITY。
3. 订阅中包含公钥等必要参数。

## 选购时的判断

本站只在品牌资料明确提到 REALITY 时才列入支持名单。仅写 VLESS 的品牌，一律按“未确认”处理。如果这是你的必要条件，请在智能匹配中勾选 REALITY，并在付款前向客服复核。
