package cn.iocoder.yudao.module.eco.controller.admin.template.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Schema(description = "管理后台 - 报表模板保存 Request VO")
@Data
@Accessors(chain = true)
public class EcoTemplateSaveReqVO {

    @Schema(description = "模板编号，新建时为空")
    private Long id;
    @NotBlank(message = "模板名称不能为空")
    @Size(max = 128, message = "模板名称不能超过 128 个字符")
    private String name;
    @NotBlank(message = "填报频率不能为空")
    private String frequency;
    @NotNull(message = "制发部门不能为空")
    private Long issuingDeptId;
    @NotNull(message = "是否汇总不能为空")
    private Boolean aggregateEnabled;
    @NotNull(message = "状态不能为空")
    private Integer status;
    @Size(max = 500, message = "说明不能超过 500 个字符")
    private String description;
    @Size(max = 500, message = "备注不能超过 500 个字符")
    private String remark;
}
