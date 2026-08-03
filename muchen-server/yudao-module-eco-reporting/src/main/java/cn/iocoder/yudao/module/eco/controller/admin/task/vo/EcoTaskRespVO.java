package cn.iocoder.yudao.module.eco.controller.admin.task.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Schema(description = "管理后台 - 填报任务 Response VO")
@Data
public class EcoTaskRespVO {

    private Long id;
    private Long templateId;
    private Long deptId;
    private String frequency;
    private String periodValue;
    private Integer status;
    private LocalDateTime deadline;
    private LocalDateTime submittedAt;
    private Long submittedBy;
    private String description;
    private String reporterNote;
    private String returnReason;
    private String reporterName;
    private String auditorName;
}
