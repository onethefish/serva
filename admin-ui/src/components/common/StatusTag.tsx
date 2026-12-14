import {Tag} from 'antd';
import type {FC, ReactNode} from 'react';

interface StatusTagProps {
    /** antd Tag 颜色（success/default/error/warning/processing 或色值） */
    color?: string;
    /** 状态文案 */
    children: ReactNode;
}

/** 状态标签：统一列表与详情页的状态展示样式。 */
const StatusTag: FC<StatusTagProps> = ({color, children}) => (
    <Tag color={color}>{children}</Tag>
);

export default StatusTag;
