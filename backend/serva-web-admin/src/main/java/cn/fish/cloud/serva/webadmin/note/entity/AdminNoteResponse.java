package cn.fish.cloud.serva.webadmin.note.entity;

import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

/**
 * 管理端笔记视图。
 */
@Getter
@Setter
public class AdminNoteResponse {

    /** 笔记 id */
    private Long id;

    /** 所属用户 id */
    private Long userId;

    /** 标题 */
    private String title;

    /** 正文 */
    private String content;

    /** 附件文件 id */
    private String attachmentId;

    /** 创建时间 */
    private LocalDateTime createdAt;

    /** 更新时间 */
    private LocalDateTime updatedAt;
}
