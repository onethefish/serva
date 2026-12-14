package cn.fish.cloud.serva.infrastructure.repository.note;

import cn.fish.cloud.serva.common.page.PageData;
import cn.fish.cloud.serva.infrastructure.repository.note.entity.NoteEntity;

/**
 * 示例笔记资源访问接口：数据库访问的唯一出口。
 */
public interface NoteDb {

    /**
     * 分页查询指定用户的笔记。
     *
     * @param userId   用户 id
     * @param pageNum  页码，从 1 开始
     * @param pageSize 每页记录数
     * @return 分页结果
     */
    PageData<NoteEntity> queryPage(Long userId, long pageNum, long pageSize);

    /**
     * 按可选用户与关键词分页检索笔记（跨用户检索）。
     *
     * @param userId   用户 id；为 null 时不限用户
     * @param keyword  标题/正文关键词；为空时不限关键词
     * @param pageNum  页码，从 1 开始
     * @param pageSize 每页记录数
     * @return 分页结果
     */
    PageData<NoteEntity> searchPage(Long userId, String keyword, long pageNum, long pageSize);

    /**
     * 按 id 查询笔记。
     *
     * @param id 笔记 id
     * @return 笔记实体；不存在返回 null
     */
    NoteEntity queryById(Long id);

    /**
     * 新增笔记。
     *
     * @param entity 笔记实体
     * @return 写入后的实体（含主键）
     */
    NoteEntity add(NoteEntity entity);

    /**
     * 更新笔记。
     *
     * @param entity 笔记实体
     * @return 影响行数
     */
    int update(NoteEntity entity);

    /**
     * 逻辑删除笔记。
     *
     * @param id 笔记 id
     * @return 影响行数
     */
    int remove(Long id);
}
