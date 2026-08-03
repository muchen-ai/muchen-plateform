package cn.iocoder.yudao.module.eco.controller.admin.template.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Schema(description = "管理后台 - 报表模板分页 Request VO")
@Data
@EqualsAndHashCode(callSuper = true)
public class EcoTemplatePageReqVO extends PageParam {

    @Schema(description = "模板名称")
    private String name;
    @Schema(description = "填报频率")
    private String frequency;
    @Schema(description = "制发部门")
    private Long issuingDeptId;
    @Schema(description = "状态")
    private Integer status;
}
