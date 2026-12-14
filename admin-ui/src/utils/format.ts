import dayjs from 'dayjs';

/**
 * 格式化日期时间（YYYY-MM-DD HH:mm）；空值返回「-」。
 */
export const formatDateTime = (value?: string | null): string =>
    value ? dayjs(value).format('YYYY-MM-DD HH:mm') : '-';
