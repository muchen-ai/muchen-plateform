package cn.iocoder.yudao.module.eco.controller.admin.indicator.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Schema(description = "管理后台 - 指标 Response VO")
@Data
public class EcoIndicatorRespVO {

    private Long id;
    private Long parentId;
    private String name;
    private String code;
    private Integer level;
    private String unit;
    private String dataType;
    private Long deptId;
    private BigDecimal minValue;
    private BigDecimal maxValue;
    private Integer sort;
    private Integer status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
