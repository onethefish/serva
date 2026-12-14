import AppErrorBoundary from '@/components/common/AppErrorBoundary';
import '@/styles/global.scss';
import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <AppErrorBoundary>
            <App/>
        </AppErrorBoundary>
    </StrictMode>,
);
