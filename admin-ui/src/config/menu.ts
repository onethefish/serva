/**
 * 菜单与路由元数据（代码常量，不读数据库菜单）。
 *
 * key 同时作为 antd Menu 的 key 与路由 path；一级菜单无子菜单。
 */
export interface MenuConfigItem {
    /** 菜单键与路由路径（以 / 开头） */
    key: string;
    /** 菜单标题 */
    label: string;
    /** 图标键（映射见 BasicLayout/icons.tsx） */
    icon: string;
}

export const MENU_ITEMS: MenuConfigItem[] = [
    {key: '/home', label: '概览', icon: 'dashboard'},
    {key: '/notes', label: '笔记管理', icon: 'file'},
];

/**
 * 解析路径对应的面包屑：命中菜单路径时返回「serva 管理端 / 菜单名」，
 * 新建/编辑子路由追加末级标题。
 */
export const resolveBreadcrumbs = (pathname: string): { title: string }[] => {
    const menu = MENU_ITEMS.find((item) => pathname === item.key || pathname.startsWith(`${item.key}/`));
    const trail = [{title: 'serva 管理端'}];
    if (!menu) {
        return trail;
    }
    trail.push({title: menu.label});
    if (pathname === `${menu.key}/create`) {
        trail.push({title: `新增${menu.label.replace('管理', '')}`});
    } else if (pathname.endsWith('/edit')) {
        trail.push({title: `编辑${menu.label.replace('管理', '')}`});
    }
    return trail;
};
