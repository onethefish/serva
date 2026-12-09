package cn.fish.cloud.serva.webapp.user.controller;

import cn.fish.cloud.serva.core.user.UserCoreService;
import cn.fish.cloud.serva.web.controller.BaseController;
import cn.fish.cloud.serva.web.response.ResponseResult;
import cn.fish.cloud.serva.webapp.common.CurrentUser;
import cn.fish.cloud.serva.webapp.user.converter.UserConverter;
import cn.fish.cloud.serva.webapp.user.entity.UserResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * APP 用户接口。
 */
@RestController
@RequestMapping("/api/v1/users")
@RequiredArgsConstructor
public class UserController extends BaseController {

    private final UserCoreService userCoreService;

    /**
     * 查询当前登录用户资料。
     *
     * @return 用户资料
     */
    @GetMapping("/me")
    public ResponseResult<UserResponse> me() {
        return result(UserConverter.toResponse(userCoreService.queryById(CurrentUser.id())));
    }
}
