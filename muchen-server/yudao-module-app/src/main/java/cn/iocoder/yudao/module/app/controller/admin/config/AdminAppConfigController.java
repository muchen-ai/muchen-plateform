package cn.iocoder.yudao.module.app.controller.admin.config;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.module.app.controller.admin.config.vo.AdminAppConfigSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.config.vo.AppConfigRespVO;
import cn.iocoder.yudao.module.app.service.config.AppConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.validation.Valid;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "管理后台 - 应用配置")
@RestController
@RequestMapping("/app/config")
@Validated
public class AdminAppConfigController {

    @Resource
    private AppConfigService appConfigService;

    @GetMapping("/get")
    @Operation(summary = "获取应用配置")
    @PreAuthorize("@installationAccess.allowed() and @ss.hasPermission('app:config:query')")
    public CommonResult<AppConfigRespVO> getConfig() {
        return success(appConfigService.getConfig());
    }

    @PutMapping("/update")
    @Operation(summary = "更新应用配置")
    @PreAuthorize("@installationAccess.allowed() and @ss.hasPermission('app:config:update')")
    public CommonResult<Boolean> updateConfig(@Valid @RequestBody AdminAppConfigSaveReqVO reqVO) {
        appConfigService.updateConfig(reqVO);
        return success(true);
    }

}
