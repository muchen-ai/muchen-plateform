package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Schema(description = "移动端 - 区域指标总览 Response VO")
@Data
public class EcoMobileOverviewRespVO {

    private String periodValue;
    private Long indicatorCount;
    private Integer departmentCount;
    private Integer taskCount;
    private Integer submittedTaskCount;
    private String completionRate;
    private String insight;
    private List<EcoMobileIndicatorRespVO> headlineIndicators = new ArrayList<>();
    private List<EcoMobileDepartmentRespVO> departments = new ArrayList<>();
}
