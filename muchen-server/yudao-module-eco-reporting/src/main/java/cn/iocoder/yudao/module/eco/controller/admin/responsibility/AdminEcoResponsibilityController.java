package cn.iocoder.yudao.module.eco.controller.admin.responsibility;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportConfirmReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportPreviewReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityRespVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityDO;
import cn.iocoder.yudao.module.eco.service.responsibility.EcoResponsibilityCatalogService;
import cn.iocoder.yudao.module.eco.service.responsibility.EcoResponsibilityExcelParser;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import javax.validation.Valid;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "管理后台 - 数据责任清单")
@RestController
@RequestMapping("/eco/responsibility")
@Validated
public class AdminEcoResponsibilityController {

    @Resource
    private EcoResponsibilityCatalogService catalogService;

    @Resource
    private EcoResponsibilityExcelParser excelParser;

    @PostMapping("/import-preview-file")
    @Operation(summary = "预览责任清单 Excel 文件")
    @PreAuthorize("@ss.hasPermission('eco:responsibility:import')")
    public CommonResult<EcoResponsibilityImportPreviewRespVO> previewImportFile(
            @RequestParam("file") MultipartFile file) throws Exception {
        return success(catalogService.previewImport(excelParser.parse(file)));
    }

    @PostMapping("/import-preview")
    @Operation(summary = "预览数据责任清单导入")
    @PreAuthorize("@ss.hasPermission('eco:responsibility:import')")
    public CommonResult<EcoResponsibilityImportPreviewRespVO> previewImport(
            @Valid @RequestBody EcoResponsibilityImportPreviewReqVO reqVO) {
        return success(catalogService.previewImport(reqVO.getRows()));
    }

    @PostMapping("/import-confirm")
    @Operation(summary = "确认数据责任清单导入")
    @PreAuthorize("@ss.hasPermission('eco:responsibility:import')")
    public CommonResult<Integer> confirmImport(
            @Valid @RequestBody EcoResponsibilityImportConfirmReqVO reqVO) {
        return success(catalogService.confirmImport(reqVO.getRows(), reqVO.getDeptMappings()));
    }

    @GetMapping("/page")
    @Operation(summary = "获得数据责任项分页")
    @PreAuthorize("@ss.hasPermission('eco:responsibility:query')")
    public CommonResult<PageResult<EcoResponsibilityRespVO>> getResponsibilityPage(
            @Valid EcoResponsibilityPageReqVO reqVO) {
        PageResult<EcoResponsibilityDO> result = catalogService.getResponsibilityPage(reqVO);
        return success(BeanUtils.toBean(result, EcoResponsibilityRespVO.class));
    }
}
