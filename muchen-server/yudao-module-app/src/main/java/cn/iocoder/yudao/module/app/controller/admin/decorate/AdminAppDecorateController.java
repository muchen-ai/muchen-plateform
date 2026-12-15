package cn.iocoder.yudao.module.app.controller.admin.decorate;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.module.app.controller.admin.decorate.vo.AdminAppDecorateTemplateSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.decorate.vo.AppDecorateTemplateRespVO;
import cn.iocoder.yudao.module.app.service.decorate.AppDecorateService;
import cn.iocoder.yudao.module.app.controller.admin.decorate.vo.TemplateRevision;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.validation.Valid;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "管理后台 - 应用装修模板")
@RestController
@RequestMapping("/app/decorate-template")
@Validated
public class AdminAppDecorateController {

    @Resource
    private AppDecorateService appDecorateService;

    @GetMapping("/get")
    @Operation(summary = "获取装修模板")
    @PreAuthorize("@installationAccess.allowed() and @ss.hasPermission('app:decorate-template:query')")
    public CommonResult<AppDecorateTemplateRespVO> getTemplate(@RequestParam(value = "id", required = false) Long id) {
        return success(appDecorateService.getTemplate(id));
    }

    @PutMapping("/update")
    @Operation(summary = "更新默认装修模板")
    @PreAuthorize("@installationAccess.allowed() and @ss.hasPermission('app:decorate-template:update')")
    public CommonResult<Boolean> updateTemplate(@Valid @RequestBody AdminAppDecorateTemplateSaveReqVO reqVO) {
        appDecorateService.updateTemplate(reqVO);
        return success(true);
    }

    @PutMapping("/restore")
    @Operation(summary = "恢复上一个版本")
    @PreAuthorize("@installationAccess.allowed() and @ss.hasPermission('app:decorate-template:update')")
    public CommonResult<Boolean> restore(@Valid @RequestBody TemplateRevision revision) {
        appDecorateService.restoreTemplate(revision.getId(), revision.getVersion());
        return success(true);
    }

}
