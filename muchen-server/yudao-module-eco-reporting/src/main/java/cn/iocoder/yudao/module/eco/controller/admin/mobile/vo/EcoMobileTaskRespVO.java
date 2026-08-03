package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Schema(description = "移动端 - 填报任务 Response VO")
@Data
public class EcoMobileTaskRespVO {

    private Long id;
    private Long templateId;
    private Long deptId;
    private String frequency;
    private String periodValue;
    private Integer status;
    private LocalDateTime deadline;
    private LocalDateTime submittedAt;
    private String description;
    private String reporterName;
    private String auditorName;
}
