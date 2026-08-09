package cn.iocoder.yudao.module.eco.controller.admin.mobile;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskDetailRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportAttachmentRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;
import cn.iocoder.yudao.module.eco.service.mobile.EcoMobileReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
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
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

@Tag(name = "移动端 - 区域指标填报")
@RestController
@RequestMapping("/eco/mobile/report")
@Validated
public class AdminEcoMobileReportController {

    @Resource
    private EcoMobileReportService reportService;

    @GetMapping("/my-task-page")
    @Operation(summary = "获得我的填报任务")
    @PreAuthorize("@ss.hasAnyPermissions('eco:mobile:query', 'eco:report:query')")
    public CommonResult<PageResult<EcoMobileTaskRespVO>> myTaskPage(@Valid EcoMobileTaskPageReqVO reqVO) {
        return success(reportService.getMyTaskPage(getLoginUserId(), reqVO));
    }

    @GetMapping("/get")
    @Operation(summary = "获得我的填报任务详情")
    @PreAuthorize("@ss.hasAnyPermissions('eco:mobile:query', 'eco:report:query')")
    public CommonResult<EcoMobileTaskDetailRespVO> get(@RequestParam("taskId") Long taskId) {
        return success(reportService.getTask(getLoginUserId(), taskId));
    }

    @PostMapping("/save")
    @Operation(summary = "保存移动端填报草稿")
    @PreAuthorize("@ss.hasAnyPermissions('eco:mobile:save', 'eco:report:save')")
    public CommonResult<Boolean> save(@Valid @RequestBody EcoReportSaveReqVO reqVO) {
        reportService.save(getLoginUserId(), reqVO);
        return success(true);
    }

    @PostMapping("/submit")
    @Operation(summary = "提交移动端填报")
    @PreAuthorize("@ss.hasAnyPermissions('eco:mobile:submit', 'eco:report:submit')")
    public CommonResult<Boolean> submit(@RequestParam("taskId") Long taskId) {
        reportService.submit(getLoginUserId(), taskId);
        return success(true);
    }

    @PostMapping("/attachment/upload")
    @Operation(summary = "上传移动端填报附件")
    @Parameter(name = "file", description = "附件文件", required = true,
            schema = @Schema(type = "string", format = "binary"))
    @PreAuthorize("@ss.hasAnyPermissions('eco:mobile:attachment', 'eco:report:attachment')")
    public CommonResult<Long> upload(@RequestParam("taskId") Long taskId,
                                     @RequestParam("file") MultipartFile file) throws Exception {
        return success(reportService.uploadAttachment(getLoginUserId(), taskId, file));
    }

    @GetMapping("/attachment/list")
    @Operation(summary = "获得移动端填报附件")
    @PreAuthorize("@ss.hasAnyPermissions('eco:mobile:query', 'eco:report:query')")
    public CommonResult<List<EcoReportAttachmentRespVO>> attachments(@RequestParam("taskId") Long taskId) {
        List<EcoReportAttachmentDO> attachments = reportService.getAttachments(getLoginUserId(), taskId);
        return success(BeanUtils.toBean(attachments, EcoReportAttachmentRespVO.class));
    }

    @DeleteMapping("/attachment/delete")
    @Operation(summary = "删除移动端填报附件")
    @PreAuthorize("@ss.hasAnyPermissions('eco:mobile:attachment', 'eco:report:attachment')")
    public CommonResult<Boolean> deleteAttachment(@RequestParam("id") Long id) throws Exception {
        reportService.deleteAttachment(getLoginUserId(), id);
        return success(true);
    }
}
