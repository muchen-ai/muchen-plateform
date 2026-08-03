package cn.iocoder.yudao.module.eco.controller.admin.template;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateFieldRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateFieldSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplatePageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import cn.iocoder.yudao.module.eco.service.template.EcoTemplateService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.validation.Valid;
import java.util.List;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "管理后台 - 报表模板")
@RestController
@RequestMapping("/eco/template")
@Validated
public class AdminEcoTemplateController {

    @Resource
    private EcoTemplateService templateService;

    @PostMapping("/create")
    @Operation(summary = "创建报表模板")
    @PreAuthorize("@ss.hasPermission('eco:template:create')")
    public CommonResult<Long> create(@Valid @RequestBody EcoTemplateSaveReqVO reqVO) {
        return success(templateService.createTemplate(reqVO));
    }

    @PutMapping("/update")
    @Operation(summary = "更新报表模板")
    @PreAuthorize("@ss.hasPermission('eco:template:update')")
    public CommonResult<Boolean> update(@Valid @RequestBody EcoTemplateSaveReqVO reqVO) {
        templateService.updateTemplate(reqVO);
        return success(true);
    }

    @DeleteMapping("/delete")
    @Operation(summary = "删除报表模板")
    @PreAuthorize("@ss.hasPermission('eco:template:delete')")
    public CommonResult<Boolean> delete(@RequestParam("id") Long id) {
        templateService.deleteTemplate(id);
        return success(true);
    }

    @PostMapping("/copy")
    @Operation(summary = "复制报表模板")
    @PreAuthorize("@ss.hasPermission('eco:template:copy')")
    public CommonResult<Long> copy(@RequestParam("id") Long id) {
        return success(templateService.copyTemplate(id));
    }

    @GetMapping("/get")
    @Operation(summary = "获得报表模板")
    @PreAuthorize("@ss.hasPermission('eco:template:query')")
    public CommonResult<EcoTemplateRespVO> get(@RequestParam("id") Long id) {
        return success(BeanUtils.toBean(templateService.getTemplate(id), EcoTemplateRespVO.class));
    }

    @GetMapping("/page")
    @Operation(summary = "获得报表模板分页")
    @PreAuthorize("@ss.hasPermission('eco:template:query')")
    public CommonResult<PageResult<EcoTemplateRespVO>> page(@Valid EcoTemplatePageReqVO reqVO) {
        PageResult<EcoTemplateDO> result = templateService.getTemplatePage(reqVO);
        return success(BeanUtils.toBean(result, EcoTemplateRespVO.class));
    }

    @GetMapping("/fields")
    @Operation(summary = "获得报表模板字段")
    @PreAuthorize("@ss.hasPermission('eco:template:query')")
    public CommonResult<List<EcoTemplateFieldRespVO>> fields(@RequestParam("templateId") Long templateId) {
        return success(BeanUtils.toBean(templateService.getFields(templateId), EcoTemplateFieldRespVO.class));
    }

    @PostMapping("/field/save")
    @Operation(summary = "保存报表模板字段")
    @PreAuthorize("@ss.hasPermission('eco:template:update')")
    public CommonResult<Long> saveField(@Valid @RequestBody EcoTemplateFieldSaveReqVO reqVO) {
        return success(templateService.saveField(reqVO));
    }

    @DeleteMapping("/field/delete")
    @Operation(summary = "删除报表模板字段")
    @PreAuthorize("@ss.hasPermission('eco:template:update')")
    public CommonResult<Boolean> deleteField(@RequestParam("id") Long id) {
        templateService.deleteField(id);
        return success(true);
    }
}
