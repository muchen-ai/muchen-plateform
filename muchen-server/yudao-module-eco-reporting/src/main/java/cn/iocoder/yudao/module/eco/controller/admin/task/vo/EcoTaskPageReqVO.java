package cn.iocoder.yudao.module.eco.controller.admin.task.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Schema(description = "管理后台 - 填报任务分页 Request VO")
@Data
@EqualsAndHashCode(callSuper = true)
public class EcoTaskPageReqVO extends PageParam {

    private Long templateId;
    private Long deptId;
    private String frequency;
    private String periodValue;
    private Integer status;
}
