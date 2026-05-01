import {type FC, type ReactNode} from 'react'
import {Badge, Button, Card, Col, Layout, Row, Space, Statistic, Tag, Typography,} from 'antd'
import {useDemoStore} from './store'
import {useRenderHighlight} from './useRenderHighlight'

type RenderCardProps = {
  title: string
  subtitle: string
  tone: 'danger' | 'success'
  children: ReactNode
}

const RenderCard: FC<RenderCardProps> = ({title, subtitle, tone, children}) => {
  const {ref, renderCount} = useRenderHighlight()

  return (
    <div ref={ref}>
      <Badge.Ribbon color={tone === 'danger' ? 'red' : 'green'} text="render flash">
        <Card
          className={`render-card render-card-${tone}`}
          title={title}
          extra={<Tag color={tone === 'danger' ? 'red' : 'green'}>renders: {renderCount}</Tag>}
        >
          <Space direction="vertical" size="middle">
            <Typography.Text type="secondary">{subtitle}</Typography.Text>
            {children}
          </Space>
        </Card>
      </Badge.Ribbon>
    </div>
  )
}

const FullStoreCounter: FC = () => {
  const store = useDemoStore()

  return (
    <RenderCard
      title="粗订阅 count"
      subtitle="读取整个 store。color 变化时，这里也会 re-render。"
      tone="danger"
    >
      <Statistic title="count" value={store.count}/>
    </RenderCard>
  )
}

const FullStoreColor: FC = () => {
  const store = useDemoStore()

  return (
    <RenderCard
      title="粗订阅 color"
      subtitle="count 变化时，这里也会跟着 render。"
      tone="danger"
    >
      <Tag color={store.color}>{store.color}</Tag>
    </RenderCard>
  )
}

const SliceCounter: FC = () => {
  const count = useDemoStore((state) => state.count)

  return (
    <RenderCard
      title="selector count"
      subtitle="只订阅 count。color 变化不会影响它。"
      tone="success"
    >
      <Statistic title="count" value={count}/>
    </RenderCard>
  )
}

const SliceColor: FC = () => {
  const color = useDemoStore((state) => state.color)

  return (
    <RenderCard
      title="selector color"
      subtitle="只订阅 color。count 变化不会触发。"
      tone="success"
    >
      <Tag color={color}>{color}</Tag>
    </RenderCard>
  )
}

const ControlPanel: FC = () => {
  const count = useDemoStore((state) => state.count)
  const color = useDemoStore((state) => state.color)
  const increment = useDemoStore((state) => state.increment)
  const cycleColor = useDemoStore((state) => state.cycleColor)

  return (
    <Card title="操作区">
      <Space size="middle" wrap>
        <Button type="primary" onClick={increment}>
          count + 1
        </Button>
        <Button onClick={cycleColor}>change color</Button>
        <Tag color="blue">count: {count}</Tag>
        <Tag color={color}>color: {color}</Tag>
      </Space>
    </Card>
  )
}

const CompareColumn: FC<{
  title: string
  description: string
  cards: React.ReactNode
}> = ({title, description, cards}) => {
  return (
    <Card title={title}>
      <Space direction="vertical" size="large">
        <Typography.Paragraph>{description}</Typography.Paragraph>
        <Space direction="vertical" size="middle" style={{width: '100%'}}>
          {cards}
        </Space>
      </Space>
    </Card>
  )
}

export const App: FC = () => {
  return (
    <Layout className="app-shell">
      <Layout.Content className="app-content">
        <Space direction="vertical" size="large" style={{width: '100%'}}>
          <Typography>
            <Typography.Text type="secondary">zustand selector demo</Typography.Text>
            <Typography.Title level={2}>
              用 render 高亮看出：selector 让无关更新不再波及别的组件
            </Typography.Title>
            <Typography.Paragraph>
              左列故意写成反例：组件直接拿整个 store 对象。右列只拿自己关心的字段。点击按钮，看哪些卡片闪烁。
            </Typography.Paragraph>
          </Typography>

          <ControlPanel/>

          <Row gutter={[16, 16]}>
            <Col xs={24} xl={12}>
              <CompareColumn
                title="反例：订阅整个 store"
                description="任何字段变化，所有读过 store 对象的组件都会 render。"
                cards={
                  <>
                    <FullStoreCounter/>
                    <FullStoreColor/>
                  </>
                }
              />
            </Col>
            <Col xs={24} xl={12}>
              <CompareColumn
                title="推荐：selector 订阅 slice"
                description="每个组件只在自己依赖的字段变化时 render。"
                cards={
                  <>
                    <SliceCounter/>
                    <SliceColor/>
                  </>
                }
              />
            </Col>
          </Row>
        </Space>
      </Layout.Content>
    </Layout>
  )
}
