/**
 * 后端统一响应结构（ResponseResult<T>）。
 */
export interface ApiResult<T> {
    /** 业务状态码：200=成功 */
    code: string;
    /** 提示信息 */
    message: string;
    /** 链路追踪 ID */
    traceId?: string | null;
    /** 业务数据 */
    data: T;
    /** 分页元数据（分页接口返回） */
    pageParam?: PageParam | null;
}

/**
 * 分页元数据。
 */
export interface PageParam {
    /** 当前页码，从 1 开始 */
    pageNumber: number;
    /** 每页条数 */
    pageSize: number;
    /** 总记录数 */
    total: number;
    /** 总页数 */
    totalPage: number;
}

/**
 * 前端分页结果：记录 + 分页元数据。
 */
export interface PageResult<T> {
    records: T[];
    pageParam: PageParam;
}
