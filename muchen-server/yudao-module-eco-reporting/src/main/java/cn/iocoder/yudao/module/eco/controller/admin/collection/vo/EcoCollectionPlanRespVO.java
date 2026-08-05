package cn.iocoder.yudao.module.eco.controller.admin.collection.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

@Schema(description = "管理后台 - 采集计划 Response VO")
@Data
@Accessors(chain = true)
public class EcoCollectionPlanRespVO {

    private Long id;
    private Long responsibilityId;
    private String topicName;
    private String sourceDeptName;
    private String primaryIndicatorName;
    private String secondaryIndicatorName;
    private String frequency;
    private String triggerMode;
    private Integer deadlineOffsetDays;
    private Boolean autoGenerate;
    private Integer status;
}
