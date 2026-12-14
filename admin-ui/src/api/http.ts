import type {ApiResult, PageParam, PageResult} from './types';
import {message} from 'antd';
import type {AxiosError, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig} from 'axios';
import axios from 'axios';

/** 扩展请求配置：_silent 为 true 时不弹出全局错误提示；_raw 为 true 时返回完整响应体。 */
declare module 'axios' {
    export interface AxiosRequestConfig {
        _silent?: boolean;
        _raw?: boolean;
    }
}

/** 业务成功码：与 serva 统一响应保持一致。 */
const CODE_SUCCESS = '200';

const baseURL = import.meta.env.VITE_API_BASE_URL ?? '';

const axiosInstance = axios.create({
    baseURL,
    timeout: 60000,
});

/** 生成请求追踪 ID。 */
const genRequestId = (): string =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;

/**
 * 输出链路追踪信息（页面不展示，排查时复制 traceId 到日志系统检索）。
 */
const logTrace = (traceId: string | null | undefined, errorMessage: string): void => {
    if (traceId) {
        console.error(`[traceId=${traceId}] ${errorMessage}`);
    }
};

/* ========== 请求拦截器：仅注入 X-Request-Id（管理 API 无鉴权） ========== */
axiosInstance.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        if (!config.headers['X-Request-Id']) {
            config.headers['X-Request-Id'] = genRequestId();
        }
        return config;
    },
    (error) => Promise.reject(error),
);

/* ========== 响应拦截器：解包 ResponseResult<T>，统一错误处理并保留 traceId ========== */
axiosInstance.interceptors.response.use(
    async (response) => {
        if (response.config.responseType === 'blob') {
            /* 导出等接口的业务错误可能以 HTTP 200 + JSON 返回，需按业务错误处理，
               避免把错误 JSON 当成文件下载。 */
            const rawContentType = response.headers['content-type']
                ?? response.headers['Content-Type']
                ?? '';
            const contentType = (Array.isArray(rawContentType)
                ? rawContentType.join(';')
                : String(rawContentType)).toLowerCase();
            if (contentType.includes('application/json')) {
                let result: ApiResult<unknown> | null = null;
                try {
                    const text = response.data instanceof Blob
                        ? await response.data.text()
                        : (typeof response.data === 'string' ? response.data : '');
                    result = JSON.parse(text) as ApiResult<unknown>;
                } catch {
                    result = null;
                }
                const errorMsg = result?.message || '请求失败';
                logTrace(result?.traceId, errorMsg);
                message.error(errorMsg);
                return Promise.reject(Object.assign(new Error(errorMsg), {
                    code: result?.code,
                    status: response.status,
                    traceId: result?.traceId,
                }));
            }
            return response;
        }
        const body = response.data as ApiResult<unknown> | unknown;
        if (body && typeof body === 'object' && 'code' in (body as object) && 'message' in (body as object)) {
            const result = body as ApiResult<unknown>;
            if (result.code === CODE_SUCCESS) {
                return (response.config._raw ? result : result.data) as never;
            }
            logTrace(result.traceId, result.message);
            message.error(result.message || '请求失败');
            return Promise.reject(Object.assign(new Error(result.message || '请求失败'),
                {code: result.code, status: response.status, traceId: result.traceId}));
        }
        return response.data;
    },
    async (error: AxiosError<ApiResult<unknown>>) => {
        if (axios.isCancel(error)) {
            return Promise.reject(error);
        }
        const status = error.response?.status;
        let data = error.response?.data;
        if (data instanceof Blob) {
            try {
                data = JSON.parse(await data.text()) as ApiResult<unknown>;
            } catch {
                data = undefined;
            }
        }
        const originalRequest = error.config as (AxiosRequestConfig & { _retried?: boolean }) | undefined;
        const errorMsg = data?.message || error.message || '请求失败';
        if (data?.traceId) {
            logTrace(data.traceId, errorMsg);
        }
        if (!originalRequest?._silent) {
            message.error(errorMsg);
        }
        return Promise.reject(Object.assign(new Error(errorMsg), {code: data?.code, status, traceId: data?.traceId}));
    },
);

const emptyPageParam = (): PageParam => ({
    pageNumber: 1,
    pageSize: 0,
    total: 0,
    totalPage: 0,
});

/** 类型化 HTTP 客户端。响应拦截器已解包 ResponseResult<T>，返回值为 data 本身。 */
export const http = {
    get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return axiosInstance.get(url, config) as Promise<T>;
    },
    post<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
        return axiosInstance.post(url, data, config) as Promise<T>;
    },
    put<T = unknown>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
        return axiosInstance.put(url, data, config) as Promise<T>;
    },
    delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
        return axiosInstance.delete(url, config) as Promise<T>;
    },
    /**
     * 分页请求：保留完整响应体，取出 data 记录与 pageParam 元数据。
     */
    async getPage<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<PageResult<T>> {
        const result = await axiosInstance.get(url, {...config, _raw: true}) as unknown as ApiResult<T[]>;
        return {
            records: result.data ?? [],
            pageParam: result.pageParam ?? emptyPageParam(),
        };
    },
    /** 文件下载：blob 接收并返回完整响应（调用方从响应头读取文件名）。 */
    download(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<Blob>> {
        return axiosInstance.get(url, {...config, responseType: 'blob'}) as Promise<AxiosResponse<Blob>>;
    },
};
