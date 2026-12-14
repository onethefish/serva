import type {AdminNote} from '@/api/note';
import {deleteNote, queryNote, queryNotes} from '@/api/note';
import DataTable from '@/components/common/DataTable';
import ListQueryForm from '@/components/common/ListQueryForm';
import type {ListQueryField} from '@/components/common/ListQueryForm';
import ListToolbar from '@/components/common/ListToolbar';
import StateView from '@/components/common/StateView';
import {formatDateTime} from '@/utils/format';
import {ReloadOutlined} from '@ant-design/icons';
import {App, Button, Card, Descriptions, Form, Input, Modal, Space, Typography} from 'antd';
import type {ColumnsType} from 'antd/es/table';
import type {FC} from 'react';
import {useCallback, useEffect, useState} from 'react';

interface QueryValues {
    userId?: string;
    keyword?: string;
}

/**
 * 笔记管理：跨用户筛选、查看详情与逻辑删除。
 */
const NotePage: FC = () => {
    const {message, modal} = App.useApp();
    const [queryForm] = Form.useForm<QueryValues>();
    const [records, setRecords] = useState<AdminNote[]>([]);
    const [total, setTotal] = useState(0);
    const [pageNum, setPageNum] = useState(1);
    const [pageSize, setPageSize] = useState(20);
    const [query, setQuery] = useState<QueryValues>({});
    const [loading, setLoading] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detail, setDetail] = useState<AdminNote | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setLoadError(false);
        try {
            const result = await queryNotes({
                userId: query.userId?.trim() || undefined,
                keyword: query.keyword?.trim() || undefined,
                pageNum,
                pageSize,
            });
            setRecords(result.records);
            setTotal(result.pageParam.total);
        } catch {
            setLoadError(true);
        } finally {
            setLoading(false);
        }
    }, [query, pageNum, pageSize]);

    useEffect(() => {
        void load();
    }, [load]);

    const handleSearch = (values: QueryValues) => {
        setQuery(values);
        setPageNum(1);
    };

    const handleReset = () => {
        setQuery({});
        setPageNum(1);
    };

    const openDetail = async (record: AdminNote) => {
        setDetailOpen(true);
        setDetailLoading(true);
        setDetail(null);
        try {
            setDetail(await queryNote(record.id));
        } catch {
            setDetailOpen(false);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleDelete = (record: AdminNote) => {
        modal.confirm({
            title: '删除笔记',
            content: `确定删除「${record.title}」吗？删除后可在数据库层面恢复。`,
            okText: '删除',
            okButtonProps: {danger: true},
            cancelText: '取消',
            onOk: async () => {
                await deleteNote(record.id);
                message.success('已删除');
                if (records.length === 1 && pageNum > 1) {
                    setPageNum(pageNum - 1);
                } else {
                    void load();
                }
            },
        });
    };

    const fields: ListQueryField[] = [
        {
            name: 'userId',
            label: '用户 ID',
            children: <Input allowClear placeholder="请输入"/>,
            itemProps: {
                rules: [{pattern: /^\d*$/, message: '用户 ID 需为数字'}],
            },
        },
        {
            name: 'keyword',
            label: '关键词',
            children: <Input allowClear placeholder="请输入"/>,
        },
    ];

    const columns: ColumnsType<AdminNote> = [
        {title: 'ID', dataIndex: 'id', width: 200, ellipsis: true},
        {title: '用户 ID', dataIndex: 'userId', width: 200, ellipsis: true},
        {title: '标题', dataIndex: 'title', width: 200, ellipsis: true},
        {title: '正文', dataIndex: 'content', ellipsis: true},
        {
            title: '创建时间',
            dataIndex: 'createdAt',
            width: 160,
            render: (value: string | null | undefined) => formatDateTime(value),
        },
        {
            title: '更新时间',
            dataIndex: 'updatedAt',
            width: 160,
            render: (value: string | null | undefined) => formatDateTime(value),
        },
        {
            title: '操作',
            key: 'action',
            fixed: 'right',
            width: 140,
            render: (_, record) => (
                <Space size={0}>
                    <Button type="link" size="small" onClick={() => void openDetail(record)}>查看</Button>
                    <Button type="link" size="small" danger onClick={() => handleDelete(record)}>删除</Button>
                </Space>
            ),
        },
    ];

    return (
        <>
            <Typography.Title level={4} style={{marginTop: 0}}>笔记管理</Typography.Title>
            <ListQueryForm
                form={queryForm}
                fields={fields}
                onFinish={handleSearch}
                onReset={handleReset}
                loading={loading}
            />
            <Card>
                <ListToolbar
                    extra={<Button icon={<ReloadOutlined/>} onClick={() => void load()}>刷新</Button>}
                />
                {loadError ? (
                    <StateView status="error" onRetry={() => void load()}/>
                ) : (
                    <DataTable<AdminNote>
                        rowKey="id"
                        columns={columns}
                        dataSource={records}
                        loading={loading}
                        scroll={{x: 'max-content'}}
                        locale={{emptyText: <StateView status="empty" description="暂无笔记"/>}}
                        pagination={{
                            current: pageNum,
                            pageSize,
                            total,
                            showSizeChanger: true,
                            showQuickJumper: true,
                            showTotal: (count) => `共 ${count} 条`,
                            onChange: (page, size) => {
                                setPageNum(page);
                                setPageSize(size);
                            },
                        }}
                    />
                )}
            </Card>
            <Modal
                open={detailOpen}
                title="笔记详情"
                footer={null}
                width={720}
                onCancel={() => setDetailOpen(false)}
            >
                {detailLoading ? (
                    <StateView status="loading"/>
                ) : detail ? (
                    <Descriptions
                        column={1}
                        bordered
                        size="small"
                        items={[
                            {key: 'id', label: 'ID', children: detail.id},
                            {key: 'userId', label: '用户 ID', children: detail.userId},
                            {key: 'title', label: '标题', children: detail.title},
                            {
                                key: 'content',
                                label: '正文',
                                children: <div style={{whiteSpace: 'pre-wrap'}}>{detail.content || '—'}</div>,
                            },
                            {key: 'attachmentId', label: '附件', children: detail.attachmentId || '—'},
                            {key: 'createdAt', label: '创建时间', children: formatDateTime(detail.createdAt)},
                            {key: 'updatedAt', label: '更新时间', children: formatDateTime(detail.updatedAt)},
                        ]}
                    />
                ) : null}
            </Modal>
        </>
    );
};

export default NotePage;
