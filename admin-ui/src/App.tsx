import Router from '@/router';
import {App as AntApp, ConfigProvider, theme} from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import type {FC} from 'react';

dayjs.locale('zh-cn');

/**
 * 应用根组件：主色 #1677ff、圆角 6，与中台视觉基线一致。
 */
const App: FC = () => (
    <ConfigProvider
        locale={zhCN}
        theme={{
            algorithm: theme.defaultAlgorithm,
            token: {
                colorPrimary: '#1677ff',
                borderRadius: 6,
            },
        }}
    >
        <AntApp>
            <Router/>
        </AntApp>
    </ConfigProvider>
);

export default App;
