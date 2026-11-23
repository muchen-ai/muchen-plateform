package cn.iocoder.yudao.module.app.controller.app.decorate;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.tenant.core.aop.TenantIgnore;
import cn.iocoder.yudao.module.app.controller.app.decorate.vo.AppDecorateTemplateRespVO;
import cn.iocoder.yudao.module.app.service.decorate.AppDecorateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.annotation.security.PermitAll;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "用户 APP - 装修模板")
@RestController
@RequestMapping("/app/decorate")
@TenantIgnore
public class AppDecorateController {

    @Resource
    private AppDecorateService appDecorateService;

    @GetMapping("/template")
    @Operation(summary = "获取启用中的装修模板")
    @PermitAll
    public CommonResult<AppDecorateTemplateRespVO> getTemplate(@RequestParam(value = "id", required = false) Long id) {
        AppDecorateTemplateRespVO template = appDecorateService.getTemplate(id);
        // 未装修时让各版本客户端使用自己的内置首页。
        if (template.getHome().isEmpty()) {
            template.setHome(null);
        }
        return success(template);
    }

}
