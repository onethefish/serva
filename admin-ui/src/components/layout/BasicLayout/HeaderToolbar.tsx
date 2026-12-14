import {resolveBreadcrumbs} from '@/config/menu';
import {Breadcrumb} from 'antd';
import type {FC} from 'react';
import {useMemo} from 'react';
import {useLocation} from 'react-router-dom';
import styles from './index.module.scss';

/** 顶栏：仅面包屑（管理 API 无登录，不含用户区）。 */
const HeaderToolbar: FC = () => {
    const location = useLocation();
    const breadcrumbItems = useMemo(() => resolveBreadcrumbs(location.pathname), [location.pathname]);

    return (
        <div className={styles.header}>
            <Breadcrumb items={breadcrumbItems}/>
        </div>
    );
};

export default HeaderToolbar;
