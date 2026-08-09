package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Schema(description = "管理后台 - 批量接入填报行 Request VO")
@Data
@Accessors(chain = true)
public class EcoReportIntakeRowReqVO {

    @NotNull(message = "任务字段不能为空")
    private Long taskFieldId;
    @Size(max = 255, message = "填报值不能超过 255 个字符")
    private String value;
    @Size(max = 255, message = "预测值不能超过 255 个字符")
    private String forecastValue;
    @Size(max = 500, message = "说明不能超过 500 个字符")
    private String note;
}
