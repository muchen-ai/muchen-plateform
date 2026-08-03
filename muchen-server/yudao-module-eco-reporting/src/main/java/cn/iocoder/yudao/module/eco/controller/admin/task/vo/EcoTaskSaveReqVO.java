package cn.iocoder.yudao.module.eco.controller.admin.task.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Schema(description = "管理后台 - 填报任务保存 Request VO")
@Data
@Accessors(chain = true)
public class EcoTaskSaveReqVO {

    private Long id;
    @NotNull(message = "报表模板不能为空")
    private Long templateId;
    @NotNull(message = "填报部门不能为空")
    private Long deptId;
    @NotBlank(message = "填报频率不能为空")
    private String frequency;
    @NotBlank(message = "期次不能为空")
    private String periodValue;
    @NotNull(message = "截止时间不能为空")
    private LocalDateTime deadline;
    private String description;
    private String reporterNote;
    private String reporterName;
    private String auditorName;
}
