package cn.fish.cloud.serva.webapp.common;

import cn.fish.cloud.serva.common.exception.BusinessException;
import cn.fish.cloud.serva.web.auth.AuthContext;
import cn.fish.cloud.serva.web.response.StatusEnum;

/**
 * 当前登录用户工具：读取请求级登录上下文。
 */
public final class CurrentUser {

    private CurrentUser() {
    }

    /**
     * 获取当前登录用户 id。
     *
     * @return 用户 id
     */
    public static Long id() {
        Long userId = AuthContext.getUserId();
        if (userId == null) {
            throw new BusinessException(StatusEnum.JWT_ERROR.getCode(), "未登录或登录已过期");
        }
        return userId;
    }
}
