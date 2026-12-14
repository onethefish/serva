import {Button, Result} from 'antd';
import type {ErrorInfo, ReactNode} from 'react';
import {Component} from 'react';

interface AppErrorBoundaryProps {
    children: ReactNode;
}

interface AppErrorBoundaryState {
    error: Error | null;
}

/**
 * 全局错误边界：页面渲染或懒加载失败时展示错误与重试，不整页白屏。
 */
class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
    state: AppErrorBoundaryState = {error: null};

    static getDerivedStateFromError(error: Error): AppErrorBoundaryState {
        return {error};
    }

    componentDidCatch(error: Error, info: ErrorInfo): void {
        console.error('[页面渲染失败]', error, info.componentStack);
    }

    render(): ReactNode {
        if (this.state.error) {
            return (
                <Result
                    status="error"
                    title="页面加载失败"
                    subTitle={this.state.error.message || '请刷新页面后重试'}
                    extra={<Button type="primary" onClick={() => window.location.reload()}>刷新页面</Button>}
                />
            );
        }
        return this.props.children;
    }
}

export default AppErrorBoundary;
