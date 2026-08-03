package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Schema(description = "移动端 - 数据简报 Response VO")
@Data
public class EcoMobileBriefRespVO {

    private String periodValue;
    private String title;
    private String summary;
    private LocalDateTime generatedAt;
}
