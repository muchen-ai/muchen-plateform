package cn.iocoder.yudao.module.eco.controller.admin.report;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.util.json.JsonUtils;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakePreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakeReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.service.report.EcoReportIntakeService;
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
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import javax.validation.Valid;
import java.util.List;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;
import static cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants.REPORT_INTAKE_FILE_INVALID;

/** 管理后台 - 我的填报。 */
@Tag(name = "管理后台 - 指标填报")
@RestController
@RequestMapping("/eco/report")
@Validated
public class AdminEcoReportController {

    @Resource
    private EcoReportService reportService;

    @Resource
    private EcoReportIntakeService intakeService;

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

    @PostMapping("/intake/preview")
    @Operation(summary = "预览批量填报数据")
    @PreAuthorize("@ss.hasPermission('eco:report:save')")
    public CommonResult<EcoReportIntakePreviewRespVO> intakePreview(
            @Valid @RequestBody EcoReportIntakeReqVO reqVO) {
        return success(intakeService.preview(getLoginUserId(), reqVO));
    }

    @PostMapping("/intake/confirm")
    @Operation(summary = "确认批量填报数据")
    @PreAuthorize("@ss.hasPermission('eco:report:save')")
    public CommonResult<Boolean> intakeConfirm(@Valid @RequestBody EcoReportIntakeReqVO reqVO) {
        intakeService.confirm(getLoginUserId(), reqVO);
        return success(true);
    }

    @PostMapping("/intake-file/preview")
    @Operation(summary = "预览 JSON 批量填报文件")
    @PreAuthorize("@ss.hasPermission('eco:report:save')")
    public CommonResult<EcoReportIntakePreviewRespVO> intakeFilePreview(
            @RequestParam("taskId") Long taskId, @RequestParam("file") MultipartFile file) {
        if (file == null || file.isEmpty() || file.getSize() > 2 * 1024 * 1024
                || file.getOriginalFilename() == null
                || !file.getOriginalFilename().toLowerCase(java.util.Locale.ROOT).endsWith(".json")) {
            throw exception(REPORT_INTAKE_FILE_INVALID);
        }
        EcoReportIntakeReqVO reqVO;
        try {
            reqVO = JsonUtils.parseObject(file.getBytes(), EcoReportIntakeReqVO.class);
            if (reqVO == null) {
                throw exception(REPORT_INTAKE_FILE_INVALID);
            }
            reqVO.setTaskId(taskId);
        } catch (RuntimeException | java.io.IOException ex) {
            throw exception(REPORT_INTAKE_FILE_INVALID);
        }
        return success(intakeService.preview(getLoginUserId(), reqVO));
    }

    @PostMapping("/submit")
    @Operation(summary = "提交填报")
    @PreAuthorize("@ss.hasPermission('eco:report:submit')")
    public CommonResult<Boolean> submit(@RequestParam("taskId") Long taskId) {
        reportService.submit(getLoginUserId(), taskId);
        return success(true);
    }
}
