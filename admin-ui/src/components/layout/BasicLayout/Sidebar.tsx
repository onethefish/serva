import {MENU_ITEMS} from '@/config/menu';
import {getIcon} from './icons';
import {MenuFoldOutlined, MenuUnfoldOutlined} from '@ant-design/icons';
import type {MenuProps} from 'antd';
import {Layout, Menu} from 'antd';
import type {FC} from 'react';
import {useState} from 'react';
import {useLocation, useNavigate} from 'react-router-dom';
import styles from './index.module.scss';

const {Sider} = Layout;

/** 侧栏：固定菜单（代码常量），可折叠。 */
const Sidebar: FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [collapsed, setCollapsed] = useState(false);

    const items: MenuProps['items'] = MENU_ITEMS.map((item) => ({
        key: item.key,
        icon: getIcon(item.icon),
        label: item.label,
    }));

    const selectedKey = MENU_ITEMS
        .map((item) => item.key)
        .filter((key) => location.pathname === key || location.pathname.startsWith(`${key}/`))
        .sort((a, b) => b.length - a.length)[0];

    return (
        <Sider
            className={styles.sider}
            width={220}
            collapsedWidth={60}
            collapsible
            collapsed={collapsed}
            trigger={null}
            theme="light"
        >
            <div className={styles.logo}>
                {collapsed ? 'S' : 'serva 管理端'}
            </div>
            <Menu
                mode="inline"
                selectedKeys={selectedKey ? [selectedKey] : []}
                items={items}
                onClick={({key}) => navigate(key)}
                className={styles.menu}
            />
            <div className={styles.collapseBtn} onClick={() => setCollapsed((prev) => !prev)}>
                {collapsed ? <MenuUnfoldOutlined/> : <MenuFoldOutlined/>}
            </div>
        </Sider>
    );
};

export default Sidebar;
