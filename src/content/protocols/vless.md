---
title: "VLESS 协议基础说明"
description: "VLESS 是 Xray 与相关生态常用的轻量代理协议，通常与 TLS 或 REALITY 组合使用，本页说明其特点与条件。"
pubDate: 2026-12-04
faq:
  - { q: "VLESS 一定带 REALITY 吗？", a: "不是。VLESS 可以搭配不同传输层安全方案，只有资料明确写到 REALITY 才能认定使用了它。" }
  - { q: "旧客户端能用 VLESS 吗？", a: "需要内核支持 VLESS 及对应的传输配置，较旧的内核可能不支持。" }
related:
  - { title: "REALITY 技术", href: "/protocols/reality/" }
  - { title: "按协议匹配品牌", href: "/finder/" }
sources:
  - "Xray-core 项目公开文档所述的通用特性"
---

VLESS 是一种设计精简的代理协议。传统常见部署中它把加密交给外层的 TLS 或 REALITY，自身保持较低开销。

## 常见组合

| 组合 | 含义 |
| --- | --- |
| VLESS + TLS | 使用标准 TLS 证书保护传输 |
| VLESS + REALITY | 使用 REALITY 方案处理传输层安全 |

两者对客户端内核版本和配置字段的要求不同。

## 选购提示

- “支持 VLESS”不等于“支持 REALITY”。
- 如果品牌只允许官方客户端，协议名称对你的操作影响很小。
- 需要在自选客户端中使用时，应确认订阅中的传输方式。
