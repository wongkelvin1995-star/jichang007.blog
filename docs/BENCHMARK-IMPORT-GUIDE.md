# 测试记录与图片导入指南

## 数值来自哪里

测试数据从品牌 MD 的“十、节点测速与实测”解析。支持的区块：`【宽带节点实测图】`、`【站长实测】`、`【品牌方提供测速】`、`【品牌方提供连通性检测】`。写有“实测数据：待补充”的区块会跳过。图片不做 OCR，数值必须先写进 MD。

其他工具（Nekospeed、Speedtest 等）的记录按“站长实测”格式写入；解析器能识别下载、上传、延迟、抖动，其余行（如丢包）作为备注原样展示。

## 添加图片

1. 图片放入 `imports/benchmark-images/`。
2. **发布前人工检查**：IP 地址、订阅链接、账号、邮箱、二维码、浏览器标签页。有则先打码。
3. 在 `images.json` 增加条目，确认无敏感信息后才写 `"reviewed": true`。分时段节点图只填 `airport`；其他类型另填 `report`（对应记录的 slug）。
4. 依次运行 `npm run import:benchmarks`、`npm run import:airports`、`npm run verify`。

## 逐节点读数

在 `node-readings.json` 以记录 slug 为键，按地区列出各节点毫秒数（超时写 `null`）。内容检查会核对数量、均值、最小与最大值是否与地区统计一致。目前只有灵动云 2026-11-29 记录录入了逐节点读数（由整理图人工转录并通过一致性检查）。

## 自动生成的图表

- 地区延迟区间图：分时段节点记录。
- 延迟区间分布图：有逐节点读数时。
- 地区速度对比条：品牌方测速。
- 时段趋势图：**尚未实现**。需要同一品牌在多个时段的记录，目前每个品牌最多一条分时段记录。

## 待补

浪网 22:00–23:00 节点实测图。

## 手动录入测试记录（支持丢包率与样本数）

复制 `imports/tests/_template.json` 为新文件（文件名不要以下划线开头），填写后运行 `npm run import:airports`。必填：`airport`、`type`、`date`、`providedBy`、`tool`、`sourceText`；丢包率须在 0–100。未提供的数值保持 `null`。配图在 `images.json` 中用 `report` 指向生成的记录 slug，并先运行 `npm run import:benchmarks`。
