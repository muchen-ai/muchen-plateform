package cn.iocoder.yudao.module.eco.controller.admin.template.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotNull;
import java.math.BigDecimal;

@Schema(description = "管理后台 - 报表模板字段保存 Request VO")
@Data
@Accessors(chain = true)
public class EcoTemplateFieldSaveReqVO {

    @Schema(description = "字段编号，新建时为空")
    private Long id;
    @NotNull(message = "模板不能为空")
    private Long templateId;
    @NotNull(message = "指标不能为空")
    private Long indicatorId;
    private String aggregateRule;
    private BigDecimal aggregateFixedValue;
    @NotNull(message = "排序不能为空")
    private Integer sort;
    @NotNull(message = "是否必填不能为空")
    private Boolean required;
}
