import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        port: 3100,
        proxy: {
            '/api': {
                // 仅 dev server 代理使用，禁止用 VITE_ 前缀（会泄漏到客户端 env 导致绕过代理直连）
                target: process.env.API_PROXY_TARGET || 'http://localhost:8080',
                changeOrigin: true,
            },
        },
    },
    build: {
        outDir: 'dist',
        sourcemap: false,
    },
});
