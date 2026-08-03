package cn.iocoder.yudao.module.eco.controller.admin.report;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.service.report.EcoReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.validation.Valid;
import java.util.List;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

/** 管理后台 - 我的填报。 */
@Tag(name = "管理后台 - 指标填报")
@RestController
@RequestMapping("/eco/report")
@Validated
public class AdminEcoReportController {

    @Resource
    private EcoReportService reportService;

    @GetMapping("/list")
    @Operation(summary = "获得任务填报数据")
    @PreAuthorize("@ss.hasPermission('eco:report:query')")
    public CommonResult<List<EcoReportRespVO>> list(@RequestParam("taskId") Long taskId) {
        List<EcoReportDataDO> reports = reportService.getTaskReports(getLoginUserId(), taskId);
        return success(BeanUtils.toBean(reports, EcoReportRespVO.class));
    }

    @PostMapping("/save")
    @Operation(summary = "保存填报草稿")
    @PreAuthorize("@ss.hasPermission('eco:report:save')")
    public CommonResult<Boolean> save(@Valid @RequestBody EcoReportSaveReqVO reqVO) {
        reportService.saveDraft(getLoginUserId(), reqVO);
        return success(true);
    }

    @PostMapping("/submit")
    @Operation(summary = "提交填报")
    @PreAuthorize("@ss.hasPermission('eco:report:submit')")
    public CommonResult<Boolean> submit(@RequestParam("taskId") Long taskId) {
        reportService.submit(getLoginUserId(), taskId);
        return success(true);
    }
}
