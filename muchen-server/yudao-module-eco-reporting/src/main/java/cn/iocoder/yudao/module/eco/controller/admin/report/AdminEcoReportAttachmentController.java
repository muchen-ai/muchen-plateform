package cn.iocoder.yudao.module.eco.controller.admin.report;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportAttachmentRespVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;
import cn.iocoder.yudao.module.eco.service.attachment.EcoReportAttachmentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import java.util.List;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

/** 管理后台 - 填报附件。 */
@Tag(name = "管理后台 - 填报附件")
@RestController
@RequestMapping("/eco/report/attachment")
@Validated
public class AdminEcoReportAttachmentController {

    @Resource
    private EcoReportAttachmentService attachmentService;

    @GetMapping("/list")
    @Operation(summary = "获得任务附件")
    @PreAuthorize("@ss.hasPermission('eco:report:query')")
    public CommonResult<List<EcoReportAttachmentRespVO>> list(@RequestParam("taskId") Long taskId) {
        List<EcoReportAttachmentDO> attachments = attachmentService.getTaskAttachments(getLoginUserId(), taskId);
        return success(BeanUtils.toBean(attachments, EcoReportAttachmentRespVO.class));
    }

    @PostMapping("/upload")
    @Operation(summary = "上传填报附件")
    @Parameter(name = "file", description = "附件文件", required = true,
            schema = @Schema(type = "string", format = "binary"))
    @PreAuthorize("@ss.hasPermission('eco:report:attachment')")
    public CommonResult<Long> upload(@RequestParam("taskId") Long taskId,
                                     @RequestParam("file") MultipartFile file) throws Exception {
        return success(attachmentService.upload(getLoginUserId(), taskId, file));
    }

    @DeleteMapping("/delete")
    @Operation(summary = "删除填报附件")
    @PreAuthorize("@ss.hasPermission('eco:report:attachment')")
    public CommonResult<Boolean> delete(@RequestParam("id") Long id) throws Exception {
        attachmentService.delete(getLoginUserId(), id);
        return success(true);
    }
}
