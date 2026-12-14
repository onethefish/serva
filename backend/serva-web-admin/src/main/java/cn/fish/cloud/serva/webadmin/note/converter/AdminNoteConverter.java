package cn.fish.cloud.serva.webadmin.note.converter;

import cn.fish.cloud.serva.core.note.entity.NoteDTO;
import cn.fish.cloud.serva.webadmin.note.entity.AdminNoteResponse;

/**
 * 管理端笔记视图转换器。
 */
public final class AdminNoteConverter {

    private AdminNoteConverter() {
    }

    /**
     * 把核心层笔记转换为管理端视图。
     *
     * @param note 笔记业务对象
     * @return 管理端视图
     */
    public static AdminNoteResponse toResponse(NoteDTO note) {
        AdminNoteResponse response = new AdminNoteResponse();
        response.setId(note.getId());
        response.setUserId(note.getUserId());
        response.setTitle(note.getTitle());
        response.setContent(note.getContent());
        response.setAttachmentId(note.getAttachmentId());
        response.setCreatedAt(note.getCreatedAt());
        response.setUpdatedAt(note.getUpdatedAt());
        return response;
    }
}
