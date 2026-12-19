# 021 — Bun 1.5 AOT 单文件构建

日期：2026-12-19。状态：完成。

## 问题

fork 目前因为 durable 会话依赖 Node `node:sqlite`，发布物仍是一个 Node bundle 加外置依赖、资源和原生辅助文件。Bun 1.5 已实现 `node:sqlite`，并提供 `--compile --aot`、`--asset` 与 `--aot-allow-code-from-disk`。

## 决策

- 根项目以 `bun@1.5.0` 为工具链基准，并提交 Bun lockfile。
- durable-tui 增加 Bun 专用入口；workspace 仍先完成类型构建和门禁，再由 Bun 1.5 AOT 编译。
- 发布结果只包含一个可执行文件。主题、模板、文档、QuickJS WASM、Photon WASM、worker 和 fork sibling 扩展嵌入可执行文件。
- 保留 `--aot-allow-code-from-disk`，以维持用户在 `~/.pi/agent` 或项目目录安装的动态扩展兼容性。
- `packages/coding-agent/src/config.ts` 仅增加两项必要的发行接缝：优先发现 AOT 虚拟文件系统里的 package root，以及允许 fork 在编译时覆盖 package 名和版本。

## 验收

- Bun `format`、`lint`、`check`、669 个 durable-tui 测试通过。
- Linux x64 AOT 产物只包含一个可执行文件；隔离复制后的 `--version`、`--help`、`--list` 通过。
- 归档只包含一个 132 MiB 左右的平台二进制，源码 checkout 不含 `dist/`、`release/` 或生成模型数据。
- `@earendil-works/*` registry 查询确认当前 1.10.0 / `pi-images` 0.1.1 已是最新版本；Bun lockfile 冻结安装无变化。
- 项目不再依赖 Node、npm、npx、Biome 或 Husky 命令。
