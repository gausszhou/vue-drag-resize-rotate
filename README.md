# vue-drag-resize-rotate
 
[![Software License](https://img.shields.io/badge/license-MIT-brightgreen.svg?style=flat-square)](LICENSE) [![Npm Package](https://img.shields.io/npm/v/@gausszhou/vue-drag-resize-rotate.svg)](https://www.npmjs.com/package/@gausszhou/vue-drag-resize-rotate) [![CI](https://github.com/gausszhou/vue-drag-resize-rotate/actions/workflows/ci.yml/badge.svg)](https://github.com/gausszhou/vue-drag-resize-rotate/actions/workflows/ci.yml)

<p align='center'>
简体中文 | <a href="https://github.com/gausszhou/vue-drag-resize-rotate/blob/master/README.en.md">English</a>
</p>

## 在线演示

[中文在线演示地址](https://gausszhou.github.io/vue-drag-resize-rotate)

## 路线图

后续版本规划、已知限制与 issue 处理方向见 [ROADMAP.md](./ROADMAP.md)。

## 快速上手

```bash
npm install  @gausszhou/vue-drag-resize-rotate
```

```vue
<template>
  <div class="container">
    <vue-drag-resize-rotate
      :w="100"
      :h="100"
      :x="0"
      :y="0"
      :parent="true"
      :draggable="true"
      :resizable="true"
      :rotatable="true"
      @resizing="resizing"
      @rotating="rotating"
      :r="0"
    >
    {{angle}}
    </vue-drag-resize-rotate>
  </div>
</template>

<script>
import VueDragResizeRotate from "@gausszhou/vue-drag-resize-rotate";

export default {
  components: {
    VueDragResizeRotate,
  },
  data() {
    return {
      angle: 0,
    };
  },
  methods: {
    resizing(x, y, w, h) {
      console.log(x, y, w, h);
    },
    rotating(angle) {
      console.log(angle)
    },
  },
};
</script>
```

## 参考资料

```shell
https://github.com/mauricius/vue-draggable-resizable
https://github.com/gorkys/vue-draggable-resizable-gorkys
https://github.com/tmrcui/vue-draggable-resizable-rotatable   
```