package cn.iocoder.yudao.module.eco.controller.admin.task.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.math.BigDecimal;

@Schema(description = "管理后台 - 填报任务字段 Response VO")
@Data
public class EcoTaskFieldRespVO {

    private Long id;
    private Long taskId;
    private String indicatorName;
    private String indicatorCode;
    private String unit;
    private String dataType;
    private Long indicatorDeptId;
    private BigDecimal minValue;
    private BigDecimal maxValue;
    private String dataSource;
    private Integer sort;
    private Boolean required;
}
