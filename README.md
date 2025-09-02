# xhy-protable

一个基于 Vue 3、TypeScript、Vite、Pinia、Element Plus 的专业表格组件库。

## 特性

- 🚀 基于 Vue 3 和 TypeScript 构建
- ⚡ 使用 Vite 进行快速构建
- 🎨 集成 Element Plus UI 组件库
- 🍍 使用 Pinia 状态管理
- 📦 支持按需引入和 Tree Shaking
- 🎯 专注于表格组件的增强和封装

## 安装

使用 pnpm（推荐）:

```bash
pnpm add xhy-protable element-plus @element-plus/icons-vue pinia vue
```

或 npm:

```bash
npm i xhy-protable element-plus @element-plus/icons-vue pinia vue
```

## 使用

按需引入组件：

```ts
// main.ts
import { createApp } from "vue";
import App from "./App.vue";
import "element-plus/dist/index.css";

import { ProTable } from "xhy-protable";

createApp(App).component("ProTable", ProTable).mount("#app");
```

或作为插件全局安装：

```ts
import { createApp } from "vue";
import App from "./App.vue";
import "element-plus/dist/index.css";

import XhyProTable from "xhy-protable";

createApp(App).use(XhyProTable).mount("#app");
```

在模板中使用：

```vue
<template>
  <ProTable :data="rows">
    <el-table-column prop="name" label="名称" />
    <el-table-column prop="age" label="年龄" />
  </ProTable>
</template>
```

## 开发

```bash
pnpm i
pnpm dev
pnpm build
```

## 许可

MIT

## 参考

- [Geeker-Admin（基于 Vue3/TS/Vite/Pinia/Element-Plus 的后台框架）](https://github.com/HalseySpicy/Geeker-Admin)
