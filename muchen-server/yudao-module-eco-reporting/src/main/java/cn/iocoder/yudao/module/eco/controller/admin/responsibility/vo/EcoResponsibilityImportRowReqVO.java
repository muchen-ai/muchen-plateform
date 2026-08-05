package cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotBlank;

@Schema(description = "管理后台 - 责任清单导入行")
@Data
@Accessors(chain = true)
public class EcoResponsibilityImportRowReqVO {

    @NotBlank(message = "主题不能为空")
    private String topicName;
    @NotBlank(message = "责任部门不能为空")
    private String deptName;
    @NotBlank(message = "一级指标不能为空")
    private String primaryIndicatorName;
    private String secondaryIndicatorName;
    private String sourceType;
    private String updateRule;
    private String provisionMode;
    private String leaderName;
    private String sectionOwnerName;
    private String staffName;
    private String contactPhone;
}
