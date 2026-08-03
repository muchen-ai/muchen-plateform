package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "移动端 - 部门专题 Response VO")
@Data
public class EcoMobileDepartmentRespVO {

    private Long id;
    private String name;
    private Integer indicatorCount;
    private Integer taskCount;
    private Integer submittedTaskCount;
    private String completionRate;
}
