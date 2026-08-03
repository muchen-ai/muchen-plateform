package cn.iocoder.yudao.module.eco.controller.admin.indicator;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.service.indicator.EcoIndicatorService;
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

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "管理后台 - 区域指标")
@RestController
@RequestMapping("/eco/indicator")
@Validated
public class AdminEcoIndicatorController {

    @Resource
    private EcoIndicatorService indicatorService;

    @PostMapping("/create")
    @Operation(summary = "创建指标")
    @PreAuthorize("@ss.hasPermission('eco:indicator:create')")
    public CommonResult<Long> createIndicator(@Valid @RequestBody EcoIndicatorSaveReqVO reqVO) {
        return success(indicatorService.createIndicator(reqVO));
    }

    @PutMapping("/update")
    @Operation(summary = "更新指标")
    @PreAuthorize("@ss.hasPermission('eco:indicator:update')")
    public CommonResult<Boolean> updateIndicator(@Valid @RequestBody EcoIndicatorSaveReqVO reqVO) {
        indicatorService.updateIndicator(reqVO);
        return success(true);
    }

    @DeleteMapping("/delete")
    @Operation(summary = "删除指标")
    @PreAuthorize("@ss.hasPermission('eco:indicator:delete')")
    public CommonResult<Boolean> deleteIndicator(@RequestParam("id") Long id) {
        indicatorService.deleteIndicator(id);
        return success(true);
    }

    @GetMapping("/get")
    @Operation(summary = "获得指标")
    @PreAuthorize("@ss.hasPermission('eco:indicator:query')")
    public CommonResult<EcoIndicatorRespVO> getIndicator(@RequestParam("id") Long id) {
        return success(BeanUtils.toBean(indicatorService.getIndicator(id), EcoIndicatorRespVO.class));
    }

    @GetMapping("/page")
    @Operation(summary = "获得指标分页")
    @PreAuthorize("@ss.hasPermission('eco:indicator:query')")
    public CommonResult<PageResult<EcoIndicatorRespVO>> getIndicatorPage(@Valid EcoIndicatorPageReqVO reqVO) {
        PageResult<EcoIndicatorDO> result = indicatorService.getIndicatorPage(reqVO);
        return success(BeanUtils.toBean(result, EcoIndicatorRespVO.class));
    }

    @PostMapping("/import-preview")
    @Operation(summary = "预览指标导入")
    @PreAuthorize("@ss.hasPermission('eco:indicator:import')")
    public CommonResult<EcoIndicatorImportPreviewRespVO> previewImport(
            @Valid @RequestBody EcoIndicatorImportPreviewReqVO reqVO) {
        return success(indicatorService.previewImport(reqVO));
    }

    @PostMapping("/import-confirm")
    @Operation(summary = "确认指标导入")
    @PreAuthorize("@ss.hasPermission('eco:indicator:import')")
    public CommonResult<Integer> confirmImport(
            @Valid @RequestBody EcoIndicatorImportPreviewReqVO reqVO) {
        return success(indicatorService.confirmImport(reqVO));
    }
}
