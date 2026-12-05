# 收银台原型

本目录包含三个彼此独立的前端原型：纯静态 HTML、Vue 3、React。每种实现均位于独立目录，可分别预览和运行。它们是仅用于界面演示的原型，不会创建真实订单或调用支付服务。

## 目录

- `static/`：直接打开 `index.html` 即可预览。
- `vue/`：Vue 3 + Vite。
- `react/`：React + Vite。

## 运行 Vue 原型

```sh
cd prototypes/vue
npm install
npm run dev
```

## 运行 React 原型

```sh
cd prototypes/react
npm install
npm run dev
```

真实支付接入前，需由服务端创建订单、校验金额并安全处理支付渠道回调。不要在前端代码或仓库中放置商户私钥、API 密钥或后台口令。
