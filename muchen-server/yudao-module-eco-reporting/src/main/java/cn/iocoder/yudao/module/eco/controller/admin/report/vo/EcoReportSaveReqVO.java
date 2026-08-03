package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotNull;

@Schema(description = "管理后台 - 指标填报保存 Request VO")
@Data
@Accessors(chain = true)
public class EcoReportSaveReqVO {

    @NotNull(message = "任务不能为空")
    private Long taskId;
    @NotNull(message = "任务字段不能为空")
    private Long taskFieldId;
    private String value;
    private String forecastValue;
    private String note;
}
