# 棋院 · Pikafish 专业中国象棋

手机优先的中国象棋 PWA 前端。真人执红先行，Pikafish NNUE 执黑。

## 当前状态
已导入棋盘 UI、规则调用、引擎初始化代码、PWA 清单和跨源隔离配置。此提交**不包含**已编译的 Pikafish WASM 与 NNUE 网络，AI 尚不能启动。

## 构建
Node.js 20+：
```bash
npm install
npm run build
```

引擎资源需按上游 pikafish-js 的对应版本构建，放入 public/engine/，并核对构建目录、网络文件和 SHA256 完全匹配。不得混用不同版本网络。

## 上游
- https://github.com/Maicarons/pikafish-js
- https://github.com/official-pikafish/Pikafish

## 部署
Vercel 项目需要 COOP same-origin 与 COEP require-corp 响应头，见 vercel.json。