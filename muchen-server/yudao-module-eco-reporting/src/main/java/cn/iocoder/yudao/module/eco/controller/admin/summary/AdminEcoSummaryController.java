package cn.iocoder.yudao.module.eco.controller.admin.summary;

import cn.iocoder.yudao.framework.apilog.core.annotation.ApiAccessLog;
import cn.iocoder.yudao.framework.apilog.core.enums.OperateTypeEnum;
import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.framework.excel.core.util.ExcelUtils;
import cn.iocoder.yudao.module.eco.controller.admin.summary.vo.EcoSummaryResultRespVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.summary.EcoSummaryResultDO;
import cn.iocoder.yudao.module.eco.service.summary.EcoSummaryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

/** 管理后台 - 指标汇总。 */
@Tag(name = "管理后台 - 指标汇总")
@RestController
@RequestMapping("/eco/summary")
@Validated
public class AdminEcoSummaryController {

    @Resource
    private EcoSummaryService summaryService;

    @GetMapping("/list")
    @Operation(summary = "获得指标汇总结果")
    @PreAuthorize("@ss.hasPermission('eco:summary:query')")
    public CommonResult<List<EcoSummaryResultRespVO>> list(@RequestParam("templateId") Long templateId,
                                                           @RequestParam("periodValue") String periodValue) {
        return success(toVOs(summaryService.getResults(getLoginUserId(), templateId, periodValue)));
    }

    @PostMapping("/recompute")
    @Operation(summary = "重新计算指标汇总")
    @PreAuthorize("@ss.hasPermission('eco:summary:recompute')")
    public CommonResult<Boolean> recompute(@RequestParam("templateId") Long templateId,
                                            @RequestParam("periodValue") String periodValue) {
        summaryService.recompute(getLoginUserId(), templateId, periodValue);
        return success(true);
    }

    @GetMapping("/export-excel")
    @Operation(summary = "导出指标汇总")
    @PreAuthorize("@ss.hasPermission('eco:summary:export')")
    @ApiAccessLog(operateType = OperateTypeEnum.EXPORT)
    public void export(HttpServletResponse response,
                       @RequestParam("templateId") Long templateId,
                       @RequestParam("periodValue") String periodValue) throws IOException {
        List<EcoSummaryResultRespVO> rows = toVOs(summaryService.getResults(getLoginUserId(), templateId, periodValue));
        ExcelUtils.write(response, "指标汇总-" + periodValue + ".xls", "汇总结果", EcoSummaryResultRespVO.class, rows);
    }

    private static List<EcoSummaryResultRespVO> toVOs(List<EcoSummaryResultDO> rows) {
        return BeanUtils.toBean(rows, EcoSummaryResultRespVO.class);
    }
}
