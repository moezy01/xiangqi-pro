# 棋院 · Pikafish 专业中国象棋

手机优先的中国象棋人机对弈项目。目标：玩家执红先行，Pikafish 执黑；采用本地 WebAssembly 引擎与 NNUE 网络。

## 当前状态

- GitHub 仓库已初始化。
- 完整前端源码包仍待导入。
- Pikafish WASM 与匹配的 NNUE 资源尚未部署，因此目前不能宣称 AI 已可运行。
- Vercel 项目尚未创建。

## 技术要求

生产站必须配置 `Cross-Origin-Opener-Policy: same-origin` 与 `Cross-Origin-Embedder-Policy: require-corp`，否则 Pikafish pthread / SharedArrayBuffer 构建无法运行。

上游引擎与构建说明：https://github.com/Maicarons/pikafish-js
部署指南：https://maicarons.github.io/pikafish-js/docs/guide/deployment.html

## 许可

请遵守 Pikafish GPL-3.0、pikafish-js / 规则包 AGPL-3.0-or-later，以及 NNUE 权重各自的许可与分发要求。