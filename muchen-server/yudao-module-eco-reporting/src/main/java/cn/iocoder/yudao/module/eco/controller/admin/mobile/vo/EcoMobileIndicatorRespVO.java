package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "移动端 - 指标 Response VO")
@Data
public class EcoMobileIndicatorRespVO {

    private Long id;
    private String name;
    private String code;
    private String unit;
    private String dataType;
    private Long deptId;
    private String deptName;
    private Integer status;
}
