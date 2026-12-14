import type {PageResult} from './types';
import {http} from './http';

/** 管理端笔记视图（Long 主键由后端序列化为字符串）。 */
export interface AdminNote {
    id: string;
    userId: string;
    title: string;
    content?: string | null;
    attachmentId?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
}

/** 笔记检索参数。 */
export interface AdminNoteQuery {
    userId?: string;
    keyword?: string;
    pageNum: number;
    pageSize: number;
}

/** 分页检索笔记。 */
export const queryNotes = (params: AdminNoteQuery): Promise<PageResult<AdminNote>> =>
    http.getPage<AdminNote>('/api/v1/admin/notes', {params});

/** 查询笔记详情。 */
export const queryNote = (id: string): Promise<AdminNote> =>
    http.get<AdminNote>(`/api/v1/admin/notes/${id}`);

/** 删除笔记（逻辑删除）。 */
export const deleteNote = (id: string): Promise<void> =>
    http.delete<void>(`/api/v1/admin/notes/${id}`);
