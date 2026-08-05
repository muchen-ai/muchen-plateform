package cn.iocoder.yudao.module.eco.controller.admin.collection.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Schema(description = "管理后台 - 采集计划分页 Request VO")
@Data
@EqualsAndHashCode(callSuper = true)
public class EcoCollectionPlanPageReqVO extends PageParam {

    @Schema(description = "周期：day/month/quarter/half-year/year")
    private String frequency;

    @Schema(description = "状态：0启用 1停用")
    private Integer status;
}
