import {DashboardOutlined, FileTextOutlined} from '@ant-design/icons';
import type {ReactNode} from 'react';

/** 菜单图标映射（menu.ts 的 icon 键 → 图标组件）。 */
const ICONS: Record<string, ReactNode> = {
    dashboard: <DashboardOutlined/>,
    file: <FileTextOutlined/>,
};

/**
 * 按图标键取图标；未登记返回 undefined。
 */
export const getIcon = (key: string): ReactNode => ICONS[key];
