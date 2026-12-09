package cn.fish.cloud.serva.webapp.auth.controller;

import cn.fish.cloud.serva.core.auth.AuthCoreService;
import cn.fish.cloud.serva.web.controller.BaseController;
import cn.fish.cloud.serva.web.response.ResponseResult;
import cn.fish.cloud.serva.webapp.auth.converter.AuthConverter;
import cn.fish.cloud.serva.webapp.auth.entity.LoginResponse;
import cn.fish.cloud.serva.webapp.auth.entity.PhoneLoginRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * APP 认证接口。
 */
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController extends BaseController {

    private final AuthCoreService authCoreService;

    /**
     * 手机号免密登录：未注册手机号自动创建账号。
     *
     * @param request 登录请求
     * @return 令牌与用户资料
     */
    @PostMapping("/phone-login")
    public ResponseResult<LoginResponse> phoneLogin(@RequestBody PhoneLoginRequest request) {
        String phone = request == null ? null : request.getPhone();
        return result(AuthConverter.toResponse(authCoreService.phoneLogin(phone)));
    }
}
