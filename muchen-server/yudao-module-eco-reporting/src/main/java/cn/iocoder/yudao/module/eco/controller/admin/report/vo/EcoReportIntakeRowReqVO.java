package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotNull;

@Schema(description = "管理后台 - 批量接入填报行 Request VO")
@Data
@Accessors(chain = true)
public class EcoReportIntakeRowReqVO {

    @NotNull(message = "任务字段不能为空")
    private Long taskFieldId;
    private String value;
    private String forecastValue;
    private String note;
}
