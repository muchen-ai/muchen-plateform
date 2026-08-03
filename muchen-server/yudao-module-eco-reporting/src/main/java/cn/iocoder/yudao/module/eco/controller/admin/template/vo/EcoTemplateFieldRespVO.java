package cn.iocoder.yudao.module.eco.controller.admin.template.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.math.BigDecimal;

@Schema(description = "管理后台 - 报表模板字段 Response VO")
@Data
public class EcoTemplateFieldRespVO {

    private Long id;
    private Long templateId;
    private Long indicatorId;
    private String aggregateRule;
    private BigDecimal aggregateFixedValue;
    private Integer sort;
    private Boolean required;
}
