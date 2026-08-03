package cn.iocoder.yudao.module.eco.controller.admin.indicator.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Schema(description = "管理后台 - 指标分页 Request VO")
@Data
@EqualsAndHashCode(callSuper = true)
public class EcoIndicatorPageReqVO extends PageParam {

    @Schema(description = "指标名称")
    private String name;
    @Schema(description = "指标编码")
    private String code;
    @Schema(description = "归属部门")
    private Long deptId;
    @Schema(description = "状态")
    private Integer status;
}
