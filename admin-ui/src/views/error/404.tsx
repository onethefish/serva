import {Button, Result} from 'antd';
import type {FC} from 'react';
import {useNavigate} from 'react-router-dom';

/** 404：未知路由兜底。 */
const NotFoundPage: FC = () => {
    const navigate = useNavigate();
    return (
        <Result
            status="404"
            title="404"
            subTitle="页面不存在，请检查地址或从左侧菜单进入。"
            extra={<Button type="primary" onClick={() => navigate('/home')}>返回概览</Button>}
        />
    );
};

export default NotFoundPage;
