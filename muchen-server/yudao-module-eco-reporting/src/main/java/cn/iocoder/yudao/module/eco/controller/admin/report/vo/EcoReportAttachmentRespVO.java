package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Schema(description = "管理后台 - 填报附件 Response VO")
@Data
public class EcoReportAttachmentRespVO {

    private Long id;
    private Long taskId;
    private Long fileId;
    private String fileName;
    private Long fileSize;
    private String fileType;
    private Long uploadedBy;
    private LocalDateTime uploadedAt;
}
