import BasicLayout from '@/components/layout/BasicLayout';
import {Spin} from 'antd';
import type {FC, ReactNode} from 'react';
import {lazy, Suspense} from 'react';
import {BrowserRouter, Navigate, Route, Routes} from 'react-router-dom';

/* 业务页面统一懒加载 */
const HomePage = lazy(() => import('@/views/home'));
const NotePage = lazy(() => import('@/views/note'));
const NotFoundPage = lazy(() => import('@/views/error/404'));

const LazySpin: FC<{ children: ReactNode }> = ({children}) => (
    <Suspense fallback={<Spin size="large" style={{display: 'block', margin: '100px auto'}}/>}>
        {children}
    </Suspense>
);

/**
 * 路由表：根路径重定向概览；菜单固定两项；未知路由 404。
 */
const Router: FC = () => (
    <BrowserRouter>
        <Routes>
            <Route path="/" element={<BasicLayout/>}>
                <Route index element={<Navigate to="/home" replace/>}/>
                <Route path="home" element={<LazySpin><HomePage/></LazySpin>}/>
                <Route path="notes" element={<LazySpin><NotePage/></LazySpin>}/>
                <Route path="*" element={<LazySpin><NotFoundPage/></LazySpin>}/>
            </Route>
        </Routes>
    </BrowserRouter>
);

export default Router;
