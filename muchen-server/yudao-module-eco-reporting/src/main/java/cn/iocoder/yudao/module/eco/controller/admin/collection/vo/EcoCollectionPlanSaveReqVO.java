package cn.iocoder.yudao.module.eco.controller.admin.collection.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;
import javax.validation.constraints.NotNull;

@Schema(description = "管理后台 - 采集计划保存 Request VO")
@Data
@Accessors(chain = true)
public class EcoCollectionPlanSaveReqVO {

    private Long id;

    @NotNull(message = "责任项不能为空")
    private Long responsibilityId;

    @NotNull(message = "采集周期不能为空")
    private String frequency;

    @Min(value = 0, message = "截止偏移天数不能小于 0")
    @Max(value = 31, message = "截止偏移天数不能大于 31")
    private Integer deadlineOffsetDays = 5;

    private Boolean autoGenerate = true;

    private Integer status = 0;
}
