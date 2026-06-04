package cn.iocoder.yudao.module.app.controller.app.config;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.tenant.core.aop.TenantIgnore;
import cn.iocoder.yudao.module.app.controller.app.config.vo.AppConfigRespVO;
import cn.iocoder.yudao.module.app.service.config.AppConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.annotation.security.PermitAll;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "用户 APP - 应用配置")
@RestController
@RequestMapping("/app/config")
@TenantIgnore
public class AppConfigController {

    @Resource
    private AppConfigService appConfigService;

    @GetMapping
    @Operation(summary = "获取应用配置")
    @PermitAll
    public CommonResult<AppConfigRespVO> getConfig() {
        return success(appConfigService.getConfig());
    }

}
