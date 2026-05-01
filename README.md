# Zustand selector 避免无关 re-render Demo

## 简介

这个 Demo 用一页对照 UI 展示两种写法：

- 反例：组件直接读取整个 zustand store 对象
- 推荐：组件用 selector 只订阅自己关心的字段

页面里每个卡片都会在 render 时短暂高亮，所以你能肉眼看到“无关数据变化是否波及当前组件”。

## 快速开始

### 环境要求

- Node.js 20+
- pnpm 9+

### 运行

```bash
cd /Users/peng.li/workspace/freewind-demos/typescript-vite-react-antd-zustand-selector-rerender-demo
pnpm install
pnpm dev
```

默认端口：

```bash
http://localhost:42837
```

### 构建

```bash
pnpm build
```

## 概念讲解

### 第一部分：为什么“读取整个 store”会让无关组件也 render

反例组件这样写：

```tsx
const FullStoreColor: FC = () => {
  const store = useDemoStore()

  return <Tag color={store.color}>{store.color}</Tag>
}
```

它表面上只用了 `store.color`，但实际订阅的是整个 store 快照。

所以当 `count` 变化时，`FullStoreColor` 也会再次 render。

### 第二部分：selector 为什么能缩小影响范围

推荐写法：

```tsx
const SliceColor: FC = () => {
  const color = useDemoStore((state) => state.color)

  return <Tag color={color}>{color}</Tag>
}
```

这里组件只订阅 `color`。

如果这次更新只改了 `count`，zustand 会发现 `color` 没变，于是不触发这个组件 render。

## 完整示例

store 定义：

```tsx
export const useDemoStore = create<DemoState>()((set) => ({
  count: 0,
  color: 'volcano',
  increment: () => set((state) => ({ count: state.count + 1 })),
  cycleColor: () => set((state) => ({ color: nextColor(state.color) })),
}))
```

反例与推荐并排展示：

```tsx
<Row gutter={[16, 16]}>
  <Col xs={24} xl={12}>
    <CompareColumn
      title="反例：订阅整个 store"
      cards={
        <>
          <FullStoreCounter />
          <FullStoreColor />
        </>
      }
    />
  </Col>
  <Col xs={24} xl={12}>
    <CompareColumn
      title="推荐：selector 订阅 slice"
      cards={
        <>
          <SliceCounter />
          <SliceColor />
        </>
      }
    />
  </Col>
</Row>
```

render 高亮核心逻辑：

```tsx
const useRenderHighlight = () => {
  const ref = useRef<HTMLDivElement>(null)
  const renderCountRef = useRef(0)

  renderCountRef.current += 1

  useLayoutEffect(() => {
    const node = ref.current
    if (!node) return

    const animation = node.animate(
      [
        { outline: '4px solid transparent' },
        { outline: '4px solid currentColor' },
        { outline: '4px solid transparent' },
      ],
      { duration: 450, easing: 'ease-out' },
    )

    return () => animation.cancel()
  })

  return {
    ref,
    renderCount: renderCountRef.current,
  }
}
```

## 如何观察

启动后做这几步：

1. 点 `count + 1`
2. 点 `change color`
3. 再重复点几次两个按钮

你会看到：

- 左列通常两张卡一起闪
- 右列只有相关那一张闪

这就是 selector 的核心价值：把状态更新影响范围压到真正依赖该字段的组件。

## 注意事项

- 本 Demo 开了 `React.StrictMode`，开发环境下初次挂载会有额外 render，用来帮助发现副作用问题；这不影响你观察后续交互时的差异
- 这里故意把左列写成“坏例子”，真实项目里不建议在展示组件中直接拿整个 store 对象

## 完整讲解

这个 Demo 想证明的不是“zustand 天生不会 re-render”，而是：

`zustand` 是否能避免无关 re-render，取决于你怎么订阅。

如果你在组件里直接写 `useDemoStore()`，那么这个组件拿到的是整份 state。以后任意字段变化，这个组件都有机会跟着重新执行。虽然你 JSX 里只显示了一个字段，但订阅边界已经放大了。

如果你写成 `useDemoStore((state) => state.color)`，订阅边界就缩小到 `color`。以后只有 `color` 自己变化，这个组件才需要更新。`count` 再怎么改，都不会波及它。

所以 zustand 最关键的实践不是“把 state 放进 store 就结束”，而是“每个组件只拿自己需要的最小 slice”。

这个思路跟 React 组件设计本身一致：

- 依赖越少，更新面越小
- 订阅越精确，render 越可控
- UI 越拆分清楚，性能问题越容易定位

页面里 render 闪烁只是把这个机制视觉化。左边多闪，不代表 zustand 差；代表订阅方式太粗。右边少闪，才是 zustand 在实际项目里最常见、也最有价值的用法。
