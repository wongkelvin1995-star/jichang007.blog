---
title: "Shadowsocks 协议基础说明"
description: "Shadowsocks 是一种轻量的加密代理协议，客户端支持广泛。本页说明工作方式、特点与选购时的注意事项。"
pubDate: 2026-12-04
faq:
  - { q: "Shadowsocks 过时了吗？", a: "它仍在广泛使用。体验更多取决于线路质量与服务端实现，而不只是协议名称。" }
  - { q: "加密方式需要自己选吗？", a: "使用订阅时由服务端指定，客户端按订阅配置即可。" }
related:
  - { title: "Shadowsocks 与 VLESS 的区别", href: "/articles/shadowsocks-vs-vless/" }
  - { title: "VLESS 协议", href: "/protocols/vless/" }
sources:
  - "Shadowsocks 项目公开文档所述的通用特性"
---

Shadowsocks 是一种基于预共享密钥的加密代理协议。客户端在本地提供代理入口，把流量加密后发给服务端，由服务端代为访问目标。

## 特点

- 结构简单、开销较低。
- 客户端生态成熟，多数通用客户端都支持。
- 较新的版本规范采用 AEAD 类加密以改进完整性保护。

## 它决定不了什么

协议不决定线路。同样使用 Shadowsocks 的服务，经专线与经公网中转的表现可能差别很大。看资料时要把协议、线路、节点位置分开判断。

## 选购提示

如果你的设备或客户端较旧，Shadowsocks 的兼容性通常更有保障；但品牌是否允许第三方客户端仍需单独确认。
