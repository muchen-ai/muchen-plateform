package cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Schema(description = "管理后台 - 数据责任项")
@Data
public class EcoResponsibilityRespVO {

    private Long id;
    private Long topicId;
    private String topicName;
    private Long deptId;
    private String sourceDeptName;
    private String primaryIndicatorName;
    private String secondaryIndicatorName;
    private String sourceType;
    private String updateRule;
    private String provisionMode;
    private String configStatus;
    private String leaderName;
    private String sectionOwnerName;
    private String staffName;
    private String contactPhone;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
