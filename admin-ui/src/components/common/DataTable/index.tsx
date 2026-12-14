import {CheckOutlined, CopyOutlined} from '@ant-design/icons';
import type {TableProps} from 'antd';
import {Button, message, Modal, Table} from 'antd';
import type {ColumnGroupType, ColumnsType, ColumnType} from 'antd/es/table';
import type {DragEvent, HTMLAttributes, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent, ReactNode} from 'react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import styles from './index.module.scss';

const MIN_COLUMN_WIDTH = 50;

/** 双击查看时需要忽略的交互型元素 */
const INTERACTIVE_SELECTOR = [
    'button',
    'a',
    'input',
    'textarea',
    'select',
    'label',
    '.ant-btn',
    '.ant-select',
    '.ant-checkbox',
    '.ant-radio',
    '.ant-switch',
    '.ant-image',
    '.ant-popover',
].join(',');

type FlatColumn<T> = ColumnType<T>;
type AnyColumn<T> = ColumnGroupType<T> | FlatColumn<T>;

const getColumnKey = <T, >(col: FlatColumn<T>, index: number): string => {
    if (col.key !== undefined && col.key !== null) return String(col.key);
    if (col.dataIndex) {
        return Array.isArray(col.dataIndex) ? col.dataIndex.join('.') : String(col.dataIndex);
    }
    if (typeof col.title === 'string') return col.title;
    return `__column_${index}`;
};

const isGroupColumn = <T, >(col: AnyColumn<T>): col is ColumnGroupType<T> =>
    'children' in col && Boolean(col.children);

/** 表头单元格：在 antd 表头单元格上叠加列拖动与列宽调整手柄 */
interface HeaderCellProps extends HTMLAttributes<HTMLTableCellElement> {
    dtColumnKey?: string;
    dtDraggable?: boolean;
    dtDragging?: boolean;
    dtFixed?: boolean;
    onDtResize?: (key: string, width: number) => void;
    onDtDragOverColumn?: (key: string) => void;
    onDtDragStateChange?: (key: string | null) => void;
}

const ResizableSortableHeaderCell = (props: HeaderCellProps) => {
    const {
        dtColumnKey,
        dtDraggable,
        dtDragging,
        dtFixed,
        onDtResize,
        onDtDragOverColumn,
        onDtDragStateChange,
        className,
        children,
        ...restProps
    } = props;
    const thRef = useRef<HTMLTableCellElement>(null);
    const [resizing, setResizing] = useState(false);

    useEffect(() => {
        if (!resizing) document.body.style.removeProperty('cursor');
    }, [resizing]);

    const handleResizePointerDown = (event: ReactPointerEvent<HTMLSpanElement>) => {
        if (!dtColumnKey || !onDtResize || !thRef.current) return;
        event.preventDefault();
        event.stopPropagation();
        const startX = event.clientX;
        const startWidth = thRef.current.getBoundingClientRect().width;
        const handle = event.currentTarget;
        handle.setPointerCapture(event.pointerId);
        setResizing(true);
        document.body.style.cursor = 'col-resize';
        const handleMove = (move: PointerEvent) => {
            const width = Math.max(MIN_COLUMN_WIDTH, Math.round(startWidth + move.clientX - startX));
            onDtResize(dtColumnKey, width);
        };
        const handleUp = () => {
            setResizing(false);
            document.body.style.removeProperty('cursor');
            handle.removeEventListener('pointermove', handleMove);
            handle.removeEventListener('pointerup', handleUp);
        };
        handle.addEventListener('pointermove', handleMove);
        handle.addEventListener('pointerup', handleUp);
    };

    const dragProps = dtDraggable && dtColumnKey
        ? {
            draggable: true,
            onDragStart: (event: DragEvent<HTMLTableCellElement>) => {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', dtColumnKey);
                onDtDragStateChange?.(dtColumnKey);
            },
            onDragEnd: () => onDtDragStateChange?.(null),
            onDragOver: (event: DragEvent<HTMLTableCellElement>) => {
                event.preventDefault();
                event.dataTransfer.dropEffect = 'move';
                onDtDragOverColumn?.(dtColumnKey);
            },
            onDrop: (event: DragEvent<HTMLTableCellElement>) => event.preventDefault(),
        }
        : {};

    const isFixedCell = dtFixed || (className ?? '').includes('ant-table-cell-fix');

    const cellClassName = [
        isFixedCell ? '' : styles.headerCellRelative,
        dtDragging ? styles.headerCellDragging : '',
        className ?? '',
    ].filter(Boolean).join(' ');

    return (
        <th {...restProps} {...dragProps} ref={thRef} className={cellClassName}>
            {children}
            {dtColumnKey && (
                <span
                    className={`${styles.resizeHandle} ${resizing ? styles.resizeHandleActive : ''}`}
                    draggable={false}
                    onMouseDown={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                    }}
                    onPointerDown={handleResizePointerDown}
                />
            )}
        </th>
    );
};

/**
 * 中台统一数据表格：antd Table 薄封装，内置表头拖动列排序、列宽调整与双击查看完整文本。
 * Props 与 antd Table 完全一致。
 */
function DataTable<T extends object = Record<string, unknown>>(props: TableProps<T>) {
    const {columns, ...restProps} = props;

    const [columnOrder, setColumnOrder] = useState<string[] | null>(null);
    const [columnWidths, setColumnWidths] = useState<Record<string, number>>({});
    const [draggingKey, setDraggingKey] = useState<string | null>(null);
    const [cellViewer, setCellViewer] = useState<{ title?: ReactNode; text: string } | null>(null);
    const [copied, setCopied] = useState(false);

    const draggingKeyRef = useRef<string | null>(null);
    draggingKeyRef.current = draggingKey;

    const cols = useMemo(() => (columns ?? []) as AnyColumn<T>[], [columns]);

    const flatNormalKeys = useMemo(
        () => (cols.filter((col) => !isGroupColumn(col) && !col.fixed) as FlatColumn<T>[])
            .map((col, index) => getColumnKey(col, index)),
        [cols],
    );
    const flatNormalKeysRef = useRef(flatNormalKeys);
    flatNormalKeysRef.current = flatNormalKeys;

    const handleResize = useCallback((key: string, width: number) => {
        setColumnWidths((prev) => ({...prev, [key]: width}));
    }, []);

    const handleDragStateChange = useCallback((key: string | null) => {
        setDraggingKey(key);
    }, []);

    const handleDragOverColumn = useCallback((overKey: string) => {
        const dragKey = draggingKeyRef.current;
        if (!dragKey || dragKey === overKey) return;
        setColumnOrder((prev) => {
            const base = prev ?? flatNormalKeysRef.current;
            if (!base.includes(dragKey) || !base.includes(overKey)) return prev;
            const next = base.filter((key) => key !== dragKey);
            next.splice(next.indexOf(overKey), 0, dragKey);
            return next;
        });
    }, []);

    const handleCellDoubleClick = (event: ReactMouseEvent<HTMLElement>, title?: ReactNode) => {
        const target = event.target as HTMLElement;
        if (target.closest(INTERACTIVE_SELECTOR)) return;
        const text = event.currentTarget.innerText?.trim();
        if (!text) return;
        setCellViewer({title, text});
        setCopied(false);
    };

    const handleCopy = async () => {
        if (!cellViewer) return;
        try {
            await navigator.clipboard.writeText(cellViewer.text);
            setCopied(true);
            message.success('已复制到剪贴板');
            setTimeout(() => setCopied(false), 2000);
        } catch {
            message.error('复制失败，请手动复制');
        }
    };

    const getViewerTitle = (title: FlatColumn<T>['title']): ReactNode | undefined =>
        typeof title === 'function' ? undefined : title;

    const enhancedColumns = useMemo(() => {
        const applyColumn = (col: AnyColumn<T>, index: number): AnyColumn<T> => {
            if (isGroupColumn(col)) {
                return {...col, children: (col.children ?? []).map(applyColumn)};
            }
            const key = getColumnKey(col, index);
            const flat = col as FlatColumn<T>;
            const baseHeaderCellProps = flat.onHeaderCell
                ? (flat.onHeaderCell as (column: FlatColumn<T>) => HTMLAttributes<HTMLElement>)(flat)
                : undefined;
            return {
                ...flat,
                width: columnWidths[key] ?? flat.width,
                onHeaderCell: () => ({
                    ...baseHeaderCellProps,
                    dtColumnKey: key,
                    dtDraggable: !flat.fixed,
                    dtDragging: draggingKey === key,
                    dtFixed: Boolean(flat.fixed),
                    onDtResize: handleResize,
                    onDtDragOverColumn: handleDragOverColumn,
                    onDtDragStateChange: handleDragStateChange,
                } as unknown as HTMLAttributes<HTMLElement>),
                onCell: (record, rowIndex) => {
                    const base = flat.onCell?.(record, rowIndex);
                    return {
                        ...base,
                        onDoubleClick: (event: ReactMouseEvent<HTMLElement>) => {
                            base?.onDoubleClick?.(event);
                            handleCellDoubleClick(event, getViewerTitle(flat.title));
                        },
                    };
                },
            };
        };

        const flatCols = cols.filter((col) => !isGroupColumn(col)) as FlatColumn<T>[];
        const groupCols = cols.filter(isGroupColumn);
        const leftFixed = flatCols.filter((col) => col.fixed === true || col.fixed === 'left');
        const rightFixed = flatCols.filter((col) => col.fixed === 'right');
        const normal = flatCols.filter((col) => !col.fixed);

        let ordered = normal;
        if (columnOrder) {
            const pos = new Map(columnOrder.map((key, i) => [key, i]));
            ordered = [...normal].sort(
                (a, b) =>
                    (pos.get(getColumnKey(a, 0)) ?? Number.MAX_SAFE_INTEGER)
                    - (pos.get(getColumnKey(b, 0)) ?? Number.MAX_SAFE_INTEGER),
            );
        }

        return [...groupCols, ...leftFixed, ...ordered, ...rightFixed].map(applyColumn) as ColumnsType<T>;
    }, [cols, columnOrder, columnWidths, draggingKey, handleResize, handleDragOverColumn, handleDragStateChange]);

    return (
        <>
            <Table<T>
                {...restProps}
                columns={enhancedColumns}
                components={{header: {cell: ResizableSortableHeaderCell}}}
            />
            <Modal
                open={Boolean(cellViewer)}
                title={cellViewer?.title ?? '内容详情'}
                footer={null}
                width={560}
                onCancel={() => {
                    setCellViewer(null);
                    setCopied(false);
                }}
            >
                <div className={styles.cellViewerBody}>
                    <div className={styles.cellViewerText}>{cellViewer?.text}</div>
                    <Button
                        size="small"
                        type="text"
                        icon={copied
                            ? <CheckOutlined style={{color: 'var(--ant-color-success)'}}/>
                            : <CopyOutlined/>}
                        onClick={handleCopy}
                    >
                        {copied ? '已复制' : '复制'}
                    </Button>
                </div>
            </Modal>
        </>
    );
}

export default DataTable;
