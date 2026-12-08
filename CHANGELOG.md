# Changelog

本项目的所有重要变更都会记录在此文件中。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

### Added

- 新增 Vitest 单元测试与组件测试（99 个用例），覆盖工具函数、渲染、props/watcher、拖拽、缩放、旋转、吸附与冲突检测
- 新增 GitHub Actions CI：Node 22 / 24 测试矩阵，以及 lint、组件库构建、演示站构建检查
- 新增覆盖率阈值与测试辅助工具（jsdom 挂载、鼠标事件、布局尺寸模拟）
- 新增 `ROADMAP.md`，记录版本规划、工作流、已知限制与 issue 处理方向

### Changed

- 迁移 `node-sass` 到 `sass`，并补充 `highlight.js` 依赖
- 补充构建所需的 `babel-loader` 与 `vue-loader`
- README 增加路线图入口，移除友情提示与代办事项

### Fixed

- 修复 `w/h="auto"` 时首次缩放失效的问题（#21）
- 修复锁定纵横比缩放时固定角/边漂移的问题（#25）
- 修复 lint 错误：无效的 eslint-disable 注释、空 catch 块、正则多余转义
- `formatTransformVal` 支持负坐标与小数坐标
- 移除缩放逻辑中残留的调试日志

### Removed

- 移除无用的 `Jenkins.sh`
- 移除 README 中已迁移到 `ROADMAP.md` 的代办事项

## [2.0.15] - 2023-12-28

### Added

- 文档与示例代码抽离，构建时自动合并 Markdown
- 引入 Vitest 作为测试套件

### Changed

- 更新 README 与 npm 包描述
- 代码格式调整

### Fixed

- 修复部分正则判断问题和容器大小的 1px 误差问题

## [2.0.14] - 2022-07-18

### Fixed

- 修复拖拽指示箭头错误的问题（#17）
