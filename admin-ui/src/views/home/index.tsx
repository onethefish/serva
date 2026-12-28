import {Card, Col, Row, Space, Tag, Typography} from 'antd';
import type {FC} from 'react';

const {Title, Paragraph, Text} = Typography;

/**
 * 概览页：展示管理端与后端基座信息，作为新增页面的起始模板。
 */
const HomePage: FC = () => (
    <div>
        <Title level={4} style={{marginTop: 0}}>概览</Title>
        <Paragraph type="secondary">
            serva 管理端基座：代码常量菜单、无登录管理 API、统一响应解包与共享列表组件。
        </Paragraph>
        <Row gutter={[16, 16]}>
            <Col xs={24} lg={8}>
                <Card title="后端服务" size="small">
                    <Space direction="vertical" size={8}>
                        <span>Spring Boot 3.5.11 / Java 21</span>
                        <span>PostgreSQL 16 + MyBatis-Plus</span>
                        <Space size={4} wrap>
                            <Tag color="blue">/api/v1/**</Tag>
                            <Tag color="green">统一响应</Tag>
                        </Space>
                    </Space>
                </Card>
            </Col>
            <Col xs={24} lg={8}>
                <Card title="管理端" size="small">
                    <Space direction="vertical" size={8}>
                        <span>React 19 / Ant Design 6 / Vite 6</span>
                        <span>TypeScript + Sass CSS Modules</span>
                        <Space size={4} wrap>
                            <Tag color="geekblue">代码常量菜单</Tag>
                            <Tag color="green">无登录</Tag>
                        </Space>
                    </Space>
                </Card>
            </Col>
            <Col xs={24} lg={8}>
                <Card title="示例能力" size="small">
                    <Space direction="vertical" size={8}>
                        <span>跨用户检索笔记、查看详情与逻辑删除</span>
                        <Text code>GET /api/v1/admin/notes</Text>
                        <Text type="secondary">从左侧「笔记管理」进入</Text>
                    </Space>
                </Card>
            </Col>
        </Row>
        <Card title="开发约定" size="small" style={{marginTop: 16}}>
            <Paragraph style={{marginBottom: 0}}>
                列表页统一使用 <Text code>ListQueryForm</Text> + <Text code>ListToolbar</Text> +{' '}
                <Text code>DataTable</Text>；接口统一经 <Text code>src/api/http.ts</Text> 请求，成功码为字符串{' '}
                <Text code>"200"</Text>，分页元数据从 <Text code>pageParam</Text> 读取。
            </Paragraph>
        </Card>
    </div>
);

export default HomePage;
