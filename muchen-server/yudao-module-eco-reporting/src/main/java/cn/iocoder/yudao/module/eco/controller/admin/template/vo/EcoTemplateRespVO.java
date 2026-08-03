package cn.iocoder.yudao.module.eco.controller.admin.template.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.math.BigDecimal;

@Schema(description = "管理后台 - 报表模板 Response VO")
@Data
public class EcoTemplateRespVO {

    private Long id;
    private Long issuingDeptId;
    private String name;
    private String frequency;
    private Boolean aggregateEnabled;
    private Integer status;
    private String description;
    private String remark;
}
