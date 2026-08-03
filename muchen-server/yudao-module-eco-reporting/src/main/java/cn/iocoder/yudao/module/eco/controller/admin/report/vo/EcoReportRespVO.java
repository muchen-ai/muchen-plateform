package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Schema(description = "管理后台 - 指标填报数据 Response VO")
@Data
public class EcoReportRespVO {

    private Long id;
    private Long taskId;
    private Long taskFieldId;
    private String value;
    private String forecastValue;
    private String note;
    private Long filledBy;
    private LocalDateTime filledAt;
}
