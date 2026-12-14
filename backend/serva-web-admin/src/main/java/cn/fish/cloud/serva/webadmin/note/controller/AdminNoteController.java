package cn.fish.cloud.serva.webadmin.note.controller;

import cn.fish.cloud.serva.common.page.PageData;
import cn.fish.cloud.serva.core.note.NoteCoreService;
import cn.fish.cloud.serva.core.note.entity.NoteDTO;
import cn.fish.cloud.serva.web.controller.BaseController;
import cn.fish.cloud.serva.web.response.ResponseResult;
import cn.fish.cloud.serva.webadmin.note.converter.AdminNoteConverter;
import cn.fish.cloud.serva.webadmin.note.entity.AdminNoteResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/**
 * 管理端示例接口：跨用户检索与治理笔记。
 *
 * <p>管理 API 固定无登录、无鉴权守卫，仅用于本机管理端与运维调试。</p>
 */
@RestController
@RequestMapping("/api/v1/admin/notes")
@RequiredArgsConstructor
public class AdminNoteController extends BaseController {

    private final NoteCoreService noteCoreService;

    /**
     * 分页检索笔记。
     *
     * @param userId   所属用户 id；为空时不限用户
     * @param keyword  标题/正文关键词；为空时不限关键词
     * @param pageNum  页码
     * @param pageSize 每页记录数
     * @return 分页列表
     */
    @GetMapping
    public ResponseResult<List<AdminNoteResponse>> list(@RequestParam(required = false) Long userId,
                                                        @RequestParam(required = false) String keyword,
                                                        @RequestParam(defaultValue = "1") long pageNum,
                                                        @RequestParam(defaultValue = "20") long pageSize) {
        PageData<NoteDTO> page = noteCoreService.searchPage(userId, keyword, pageNum, pageSize);
        return resultPage(page.map(AdminNoteConverter::toResponse));
    }

    /**
     * 查询笔记详情。
     *
     * @param id 笔记 id
     * @return 笔记详情
     */
    @GetMapping("/{id}")
    public ResponseResult<AdminNoteResponse> detail(@PathVariable Long id) {
        return result(AdminNoteConverter.toResponse(noteCoreService.queryById(id)));
    }

    /**
     * 删除笔记（逻辑删除）。
     *
     * @param id 笔记 id
     * @return 空响应
     */
    @DeleteMapping("/{id}")
    public ResponseResult<Void> delete(@PathVariable Long id) {
        noteCoreService.removeById(id);
        return result();
    }
}
