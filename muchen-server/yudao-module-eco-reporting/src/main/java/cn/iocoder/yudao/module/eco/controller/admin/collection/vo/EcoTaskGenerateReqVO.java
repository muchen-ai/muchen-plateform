package cn.iocoder.yudao.module.eco.controller.admin.collection.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import java.time.LocalDateTime;

@Schema(description = "管理后台 - 按采集计划生成任务 Request VO")
@Data
@Accessors(chain = true)
public class EcoTaskGenerateReqVO {

    @NotNull(message = "报表模板不能为空")
    private Long templateId;

    @NotBlank(message = "采集周期不能为空")
    private String frequency;

    @NotBlank(message = "期次不能为空")
    private String periodValue;

    @NotNull(message = "截止时间不能为空")
    private LocalDateTime deadline;
}
