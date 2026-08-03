package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

@Schema(description = "移动端 - 风险预警 Response VO")
@Data
public class EcoMobileAlertRespVO {

    private Long id;
    private String periodValue;
    private String level;
    private String title;
    private String description;
    private String source;
}
