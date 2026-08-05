package cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Schema(description = "管理后台 - 数据责任项分页 Request VO")
@Data
@EqualsAndHashCode(callSuper = true)
public class EcoResponsibilityPageReqVO extends PageParam {

    @Schema(description = "来源部门名称")
    private String sourceDeptName;

    @Schema(description = "配置状态：READY/PENDING_RULE")
    private String configStatus;

    @Schema(description = "专题 ID")
    private Long topicId;

    @Schema(description = "系统部门 ID")
    private Long deptId;
}
