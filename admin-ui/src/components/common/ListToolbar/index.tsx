import {Space} from 'antd';
import type {FC, ReactNode} from 'react';

export interface ListToolbarProps {
    /** 左侧全局操作按钮（新增、批量删除等） */
    children?: ReactNode;
    /** 右侧辅助操作（导出等） */
    extra?: ReactNode;
}

/**
 * 列表页操作按钮区域（唯一实现）：表格卡片内、表格上方，
 * 左对齐、8px 间距、与表格保持 16px 间距。
 */
const ListToolbar: FC<ListToolbarProps> = ({children, extra}) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16}}>
        <Space size={8} wrap>
            {children}
        </Space>
        {extra ? (
            <div style={{marginLeft: 'auto'}}>
                <Space size={8} wrap>
                    {extra}
                </Space>
            </div>
        ) : null}
    </div>
);

export default ListToolbar;
