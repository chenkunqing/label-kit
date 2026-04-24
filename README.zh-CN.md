# @chenkunqing/label-kit

[English](./README.md) | [简体中文](./README.zh-CN.md)

## 目录

- [功能概览](#功能概览)
- [当前状态](#当前状态)
- [为什么不直接复制代码？](#为什么不直接复制代码)
- [安装](#安装)
- [快速开始](#快速开始)
- [API](#api)
- [集成示例](#集成示例)
- [Demo](#demo)
- [本地开发](#本地开发)
- [发布检查清单](#发布检查清单)
- [当前不包含](#当前不包含)
- [适合解决的问题](#适合解决的问题)
- [不负责的部分](#不负责的部分)

一个与框架无关的 `label` / `hashtag` 工具包，适合需要以下能力的应用：

- 从富文本或 HTML 内容中解析 `#标签`
- 生成标签建议列表
- 按名称查找标签，不存在时自动创建
- 对比内容变更，计算需要新增或移除的标签绑定
- 为标签胶囊（chip）生成一致的颜色样式

这个包来自真实项目中的通用能力抽取，重点放在可复用逻辑本身，不依赖特定的状态管理、路由或 API 客户端。

## 功能概览

这个包当前提供 5 类核心能力：

### 1. 标签解析

从富文本或 HTML 内容中提取 `#标签`。

适用场景：

- 编辑器内容保存前扫描标签
- 笔记、文档、评论内容中的 hashtag 提取
- 将内容中的 `#标签` 同步到数据库中的标签关系

对应函数：

- `parseHashtags`

### 2. 标签高亮

将内容中的 `#标签` 包装成带 class 的 HTML 片段，方便在卡片、预览区或富文本只读区域中统一展示。

适用场景：

- 内容卡片中的标签高亮
- 详情页只读预览
- 服务端或客户端渲染后的 HTML 二次处理

对应函数：

- `highlightHashtags`

### 3. 标签建议项生成

根据已有标签列表和当前输入内容，生成“匹配已有标签 + 可创建新标签”的建议结果。

适用场景：

- 输入 `#` 后的自动补全下拉
- 标签搜索面板
- 标签选择器中的即时过滤

对应函数：

- `buildHashtagSuggestionItems`

### 4. 标签解析与创建

根据标签名解析已有标签 id；当标签不存在时，调用你提供的创建方法补齐。

适用场景：

- 保存内容时自动创建新标签
- 通过名称批量映射到数据库中的标签 id
- 做“先查找，不存在就创建”的标签流程

对应函数：

- `resolveTagIds`

### 5. 标签绑定差异计算

比较旧内容和新内容中出现的 `#标签`，计算哪些标签需要新增绑定、哪些需要移除绑定。

适用场景：

- 编辑器关闭时同步标签关系
- 保存前做增量更新，而不是全量重建绑定
- 需要把“文本中的标签”映射到“结构化标签关系”的系统

对应函数：

- `computeHashtagTagChanges`

### 6. 标签颜色与样式

提供标签颜色预设、颜色 key 列表，以及适合标签胶囊展示的样式对象。

适用场景：

- 标签 chip 样式统一
- 标签颜色主题管理
- 列表页、详情页、选择器的标签视觉统一

对应函数与常量：

- `getTagChipStyle`
- `getTagColorValue`
- `TAG_COLOR_KEYS`
- `TAG_COLOR_PRESETS`
- `DEFAULT_TAG_TEXT_COLOR`

## 当前状态

- 已整理为可独立发布的 npm 包形态
- 当前包名为 `@chenkunqing/label-kit`
- 如果你把这个目录迁移到新的 GitHub 仓库，通常只需要修改包名、仓库地址和发布元数据即可

## 为什么不直接复制代码？

如果只是一次性的内部项目，直接复制代码当然可以；但一旦有多个项目都要用这套能力，复制粘贴通常很快就会失控。

改成包而不是直接复制，主要有几个好处：

- 修复一次问题，就可以被所有项目复用
- 能力边界更清晰，不容易把某个业务项目的实现细节一并带过去
- 升级过程更容易管理，因为变更是带版本的
- 测试、文档和源码会绑定在同一个可复用单元里
- 后续新项目可以直接安装，不需要再次手工抽代码

如果你的场景确实只有单项目、短周期、不会复用，那么直接复制也未必有问题。这个包的存在，主要是为了“标签能力会跨产品持续复用”的场景。

## 安装

```bash
npm install @chenkunqing/label-kit
```

## 快速开始

```ts
import {
  parseHashtags,
  highlightHashtags,
  buildHashtagSuggestionItems,
  resolveTagIds,
  computeHashtagTagChanges,
  getTagChipStyle,
} from '@chenkunqing/label-kit';

const names = parseHashtags('<p>#设计 #路线图</p>');
// ['设计', '路线图']

const highlighted = highlightHashtags('<p>#设计 #路线图</p>');
// <p><span class="hashtag-tag">#设计</span> <span class="hashtag-tag">#路线图</span></p>

const suggestions = buildHashtagSuggestionItems(
  [
    { id: '1', name: '设计' },
    { id: '2', name: '路线图' },
  ],
  '设',
);

const chipStyle = getTagChipStyle('blue');
```

## API

### `parseHashtags(html: string): string[]`

从富文本或 HTML 字符串中提取唯一的 `#标签` 名称。

行为说明：

- 解析前会先移除 HTML 标签
- 支持 Unicode 字母和数字
- 支持 `_`、`-`、`/`
- 会忽略纯 3 位和 6 位的十六进制色号，例如 `#FFF`、`#FF0000`

示例：

```ts
parseHashtags('<p>#设计 #2026-04-24 #ND17027/V1</p>');
```

### `highlightHashtags(html: string, className = 'hashtag-tag'): string`

在保留现有 HTML 结构的前提下，将匹配到的 `#标签` 包装为带 class 的 `<span>`。

示例：

```ts
highlightHashtags('<p>#设计</p>');
```

### `buildHashtagSuggestionItems(labels, query, limit = 10): TagSuggestionItem[]`

根据已有标签列表和输入内容生成建议项；当输入值不存在时，会额外追加“创建新标签”选项。

适用场景：

- 自动补全下拉框
- 富文本编辑器内联建议
- 标签搜索弹层

示例：

```ts
buildHashtagSuggestionItems(
  [
    { id: '1', name: '设计' },
    { id: '2', name: '调研' },
  ],
  '新标签',
);
```

### `resolveTagIds({ names, existing, create, matches? }): Promise<string[]>`

根据标签名称解析标签 id；如果某个标签不存在，会调用你提供的 `create` 方法创建。

典型接入方式：

```ts
const ids = await resolveTagIds({
  names: ['设计', '路线图'],
  existing: labels,
  create: async (name) => api.createLabel(name),
});
```

### `computeHashtagTagChanges({ previousContent, nextContent, existingTagIds, resolveTagIds }): Promise<HashtagTagChanges>`

比较旧内容和新内容，返回哪些解析后的标签 id 需要新增绑定，哪些需要移除绑定。

适用场景：

- 将 `#标签` 同步到显式的标签关系表
- 编辑器关闭或保存时同步标签
- 后台内容同步流程

返回结构：

```ts
type HashtagTagChanges = {
  nextTagNames: string[];
  previousTagNames: string[];
  nextTagIds: string[];
  previousTagIds: string[];
  toAdd: string[];
  toRemove: string[];
};
```

### `getTagChipStyle(colorKey: string): TagChipStyle | undefined`

根据颜色 key 返回适合标签胶囊使用的染色样式对象。

示例：

```ts
getTagChipStyle('blue');
// {
//   backgroundColor: 'rgba(44, 147, 253, 0.14)',
//   color: '#145f96',
//   borderColor: 'rgba(44, 147, 253, 0.22)'
// }
```

### `getTagColorValue(colorKey: string, isDark: boolean): string`

返回标签或卡片表面适合使用的实色值。

### 导出的常量

- `HASHTAG_NAME_SOURCE`
- `HASHTAG_QUERY_SOURCE`
- `DEFAULT_TAG_TEXT_COLOR`
- `TAG_COLOR_KEYS`
- `TAG_COLOR_PRESETS`

### 导出的类型

- `TagColorKey`
- `TagEntity`
- `TagSuggestionItem`
- `TagChipStyle`
- `ResolveTagIdsOptions`
- `ComputeHashtagTagChangesOptions`
- `HashtagTagChanges`

## 适合解决的问题

这个包更适合下面这类需求：

- 你的产品里已经有“标签”概念，而且内容中允许直接输入 `#标签`
- 你希望“文本里的标签”和“结构化标签关系”保持同步
- 你需要一个独立于业务框架的标签能力层
- 你准备在多个项目之间复用同一套标签规则

## 不负责的部分

这个包只负责标签能力本身，不直接负责下面这些内容：

- 如何存数据库
- 如何请求后端 API
- 如何渲染具体的 React/Vue 组件
- 如何和编辑器、状态管理、路由做项目级绑定

这些部分建议由你的业务项目自己实现适配层。

## 集成示例

```ts
import {
  computeHashtagTagChanges,
  resolveTagIds,
} from '@chenkunqing/label-kit';

async function syncLabels({
  previousContent,
  nextContent,
  labels,
  createLabel,
  existingLabelIds,
}: {
  previousContent: string;
  nextContent: string;
  labels: Array<{ id: string; name: string }>;
  createLabel: (name: string) => Promise<{ id: string; name: string } | null>;
  existingLabelIds: string[];
}) {
  const changes = await computeHashtagTagChanges({
    previousContent,
    nextContent,
    existingTagIds: existingLabelIds,
    resolveTagIds: (names) =>
      resolveTagIds({
        names,
        existing: labels,
        create: createLabel,
      }),
  });

  return changes;
}
```

## Demo

最小可运行 demo 在 [demo/minimal-demo.mjs](./demo/minimal-demo.mjs)。

运行方式：

```bash
npm run demo
```

## 本地开发

```bash
npm install
npm run build
npm run check
npm run pack:preview
```

## 发布检查清单

1. 如果需要，先修改正式包名。
2. 更新 `package.json` 中的 `version`。
3. 如果目录已经迁移到独立仓库，补齐仓库地址等元数据。
4. 运行 `npm run prepublishOnly`。
5. 执行 `npm publish`。

## 当前不包含

这个包目前不包含以下内容：

- React UI 组件
- Tiptap 扩展
- Zustand store
- API client
- 应用级路由或持久化逻辑

这些内容更适合作为消费方应用里的适配层，或者后续再扩展为独立导出模块。
