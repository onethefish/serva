import {DownOutlined, SearchOutlined, UpOutlined} from '@ant-design/icons';
import type {FormInstance, FormItemProps} from 'antd';
import {Button, Card, Col, Form, Row, Space} from 'antd';
import type {ReactElement, ReactNode} from 'react';
import {useState} from 'react';

/** 折叠阈值：3 列栅格下恰好 3 行的字段数；超过即出现「展开/收起」。 */
const MAX_COLLAPSED_FIELD_COUNT = 9;

/** 查询字段声明：页面只提供字段名、标签和控件。 */
export interface ListQueryField {
    /** 表单字段名（Form.Item name） */
    name: string;
    label: ReactNode;
    /** 查询控件；控件自带 allowClear 与 placeholder */
    children: ReactElement;
    /** 透传给 Form.Item 的额外属性 */
    itemProps?: Omit<FormItemProps, 'name' | 'label' | 'children'>;
}

export interface ListQueryFormProps<Values extends object> {
    form: FormInstance<Values>;
    fields: ListQueryField[];
    onFinish: (values: Values) => void;
    /** 重置后回调（通常重新查询第 1 页） */
    onReset?: () => void;
    /** label 列宽（px）：标签均不超过 5 字用 84，含 6 字标签用 100 */
    labelWidth?: number;
    loading?: boolean;
    initialValues?: Partial<Values>;
    expanded?: boolean;
    onExpandedChange?: (expanded: boolean) => void;
}

/**
 * 列表页查询表单（唯一实现）：查询卡片、三列栅格、右侧查询/重置、
 * 字段超过 9 个时展开/收起（只隐藏不卸载）。
 */
const ListQueryForm = <Values extends object>({
    form,
    fields,
    onFinish,
    onReset,
    labelWidth = 84,
    loading,
    initialValues,
    expanded,
    onExpandedChange,
}: ListQueryFormProps<Values>) => {
    const collapsible = fields.length > MAX_COLLAPSED_FIELD_COUNT;
    const controlled = expanded !== undefined;
    const [innerExpanded, setInnerExpanded] = useState(false);
    const currentExpanded = controlled ? expanded : innerExpanded;

    const handleToggle = () => {
        const next = !currentExpanded;
        if (!controlled) {
            setInnerExpanded(next);
        }
        onExpandedChange?.(next);
    };

    const handleReset = () => {
        form.resetFields();
        onReset?.();
    };

    return (
        <Card style={{marginBottom: 16}}>
            <Form form={form} labelCol={{flex: `${labelWidth}px`}} initialValues={initialValues} onFinish={onFinish}>
                <div style={{display: 'flex', alignItems: 'flex-end'}}>
                    <Row gutter={16} style={{flex: 1}}>
                        {fields.map((field, index) => {
                            const hidden = collapsible && !currentExpanded && index >= MAX_COLLAPSED_FIELD_COUNT;
                            return (
                                <Col key={field.name} xs={24} lg={12} xl={8} style={hidden ? {display: 'none'} : undefined}>
                                    <Form.Item name={field.name} label={field.label} {...field.itemProps}>
                                        {field.children}
                                    </Form.Item>
                                </Col>
                            );
                        })}
                    </Row>
                    <div style={{marginLeft: 16, marginBottom: 24, flexShrink: 0}}>
                        <Space>
                            <Button type="primary" icon={<SearchOutlined/>} htmlType="submit" loading={loading}>
                                查询
                            </Button>
                            <Button onClick={handleReset}>重置</Button>
                        </Space>
                    </div>
                </div>
                {collapsible && (
                    <div style={{textAlign: 'center'}}>
                        <Button
                            type="link"
                            icon={currentExpanded ? <UpOutlined/> : <DownOutlined/>}
                            onClick={handleToggle}
                        >
                            {currentExpanded ? '收起' : '展开'}
                        </Button>
                    </div>
                )}
            </Form>
        </Card>
    );
};

export default ListQueryForm;
