import HeaderToolbar from './HeaderToolbar';
import Sidebar from './Sidebar';
import {Layout} from 'antd';
import type {FC} from 'react';
import {Outlet} from 'react-router-dom';
import styles from './index.module.scss';

const {Content} = Layout;

/** 主布局：浅色侧栏 + 顶栏（面包屑）+ 内容区。 */
const BasicLayout: FC = () => (
    <Layout className={styles.layout}>
        <Sidebar/>
        <Layout>
            <HeaderToolbar/>
            <Content className={styles.content}>
                <Outlet/>
            </Content>
        </Layout>
    </Layout>
);

export default BasicLayout;
