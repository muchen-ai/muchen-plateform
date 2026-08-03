package cn.iocoder.yudao.module.eco.controller.admin.summary.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import cn.idev.excel.annotation.ExcelIgnoreUnannotated;
import cn.idev.excel.annotation.ExcelProperty;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "管理后台 - 指标汇总结果 Response VO")
@Data
@ExcelIgnoreUnannotated
public class EcoSummaryResultRespVO {

    private Long id;
    private Long templateId;
    private String frequency;
    private String periodValue;
    @ExcelProperty("指标编码")
    private String indicatorCode;
    @ExcelProperty("指标名称")
    private String indicatorName;
    @ExcelProperty("单位")
    private String unit;
    @ExcelProperty("汇总规则")
    private String aggregateRule;
    @ExcelProperty("汇总值")
    private BigDecimal value;
    @ExcelProperty("已填部门数")
    private Integer filledCount;
    @ExcelProperty("应填部门数")
    private Integer totalCount;
    @ExcelProperty("缺报部门")
    private String missingDepts;
    private LocalDateTime computedAt;
    private Long computedBy;
}
