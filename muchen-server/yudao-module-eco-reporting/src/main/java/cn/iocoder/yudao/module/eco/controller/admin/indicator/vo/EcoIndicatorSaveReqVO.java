package cn.iocoder.yudao.module.eco.controller.admin.indicator.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.DecimalMin;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.math.BigDecimal;

@Schema(description = "管理后台 - 指标保存 Request VO")
@Data
@Accessors(chain = true)
public class EcoIndicatorSaveReqVO {

    @Schema(description = "指标编号，新建时为空")
    private Long id;
    @Schema(description = "父指标编号")
    private Long parentId;
    @Schema(description = "指标名称", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "指标名称不能为空")
    @Size(max = 128, message = "指标名称不能超过 128 个字符")
    private String name;
    @Schema(description = "指标编码", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank(message = "指标编码不能为空")
    @Size(max = 64, message = "指标编码不能超过 64 个字符")
    private String code;
    @Schema(description = "单位")
    private String unit;
    @Schema(description = "数据类型")
    @NotBlank(message = "数据类型不能为空")
    private String dataType;
    @Schema(description = "归属部门")
    private Long deptId;
    @Schema(description = "最小值")
    @DecimalMin(value = "-9999999999999999.999999", message = "最小值超出范围")
    private BigDecimal minValue;
    @Schema(description = "最大值")
    @DecimalMin(value = "-9999999999999999.999999", message = "最大值超出范围")
    private BigDecimal maxValue;
    @Schema(description = "排序")
    @NotNull(message = "排序不能为空")
    private Integer sort;
    @Schema(description = "状态")
    @NotNull(message = "状态不能为空")
    private Integer status;
}
