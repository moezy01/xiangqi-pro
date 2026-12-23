# 棋院 · Pikafish 专业中国象棋

手机优先的中国象棋 PWA。真人执红先行，Pikafish NNUE 执黑；棋盘 UI、规则调用和浏览器引擎初始化代码已导入仓库。

## 当前真实状态

- 前端源码已导入：`index.html`、`src/`、`public/`。
- Vite 构建配置与 Vercel 响应头配置已加入。
- **Pikafish 编译后的 WASM 文件和匹配的 NNUE 网络尚未加入**，所以 AI 尚不能运行。
- Vercel 项目已创建，但 GitHub 集成尚未连通，网站尚未部署。

## 本地构建

需要 Node.js 20+：

```bash
npm install
npm run build
```

这只能验证前端包构建；没有引擎资源时，点击“启动最强引擎”会失败。

## 获取完整引擎资源

请按上游 pikafish-js 项目当前版本说明获取与引擎匹配的 JS/WASM/NNUE 资源，并放到本项目预期的 `public/engine/` 目录。不要混用不同版本的引擎与网络文件。

- 上游源码：https://github.com/Maicarons/pikafish-js
- 官方引擎：https://github.com/official-pikafish/Pikafish

项目代码中配置的 NNUE SHA256：`810ef8ecb0d0697755deac0a1d956296d762132f63b74fc4f8658f2ec5203f5b`。部署前必须核对上游资源是否与该摘要和构建版本一致。

## Vercel 部署要求

生产页面必须返回：

```http
Cross-Origin-Opener-Policy: same-origin
Cross-Origin-Embedder-Policy: require-corp
```

项目的 `vercel.json` 已配置这两个响应头。引擎资源完整后再执行正式部署和手机实测。

## 许可

遵守 Pikafish GPL-3.0、pikafish-js / 规则包 AGPL-3.0-or-later，以及 NNUE 权重各自的许可和分发要求。