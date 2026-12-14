import {Button, Empty, Result, Spin} from 'antd';
import type {FC, ReactNode} from 'react';

interface StateViewProps {
    /** 状态：加载中 / 空 / 错误 */
    status: 'loading' | 'error' | 'empty';
    /** 空态或错误态描述 */
    description?: string;
    /** 错误态重试 */
    onRetry?: () => void;
    /** 空态附加操作（如「清空筛选」） */
    extra?: ReactNode;
    /** 纵向留白 */
    paddingTop?: number;
}

/**
 * 列表/详情统一状态视图：加载中、空态（可带清空筛选）与错误态（可重试）。
 */
const StateView: FC<StateViewProps> = ({status, description, onRetry, extra, paddingTop = 48}) => {
    if (status === 'loading') {
        return <Spin size="large" style={{display: 'block', margin: `${paddingTop}px auto`}}/>;
    }
    if (status === 'error') {
        return (
            <Result
                status="error"
                title="加载失败"
                subTitle={description ?? '请稍后重试'}
                extra={onRetry ? <Button type="primary" onClick={onRetry}>重试</Button> : undefined}
                style={{paddingTop: paddingTop / 2}}
            />
        );
    }
    return (
        <Empty description={description ?? '暂无数据'} style={{paddingTop}}>
            {extra}
        </Empty>
    );
};

export default StateView;
