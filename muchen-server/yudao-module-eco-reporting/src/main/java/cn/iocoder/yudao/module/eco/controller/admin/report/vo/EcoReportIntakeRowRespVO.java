package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

@Schema(description = "管理后台 - 批量接入填报行 Response VO")
@Data
@Accessors(chain = true)
public class EcoReportIntakeRowRespVO {

    private Long taskFieldId;
    private String indicatorName;
    private String indicatorCode;
    private String unit;
    private String value;
    private String forecastValue;
    private String note;
}
