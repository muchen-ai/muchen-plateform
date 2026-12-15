package cn.iocoder.yudao.module.app.controller.app.config.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.List;
import java.util.Map;

@Schema(description = "用户 APP - 应用配置 Response VO")
@Data
public class AppConfigRespVO {

    @Schema(description = "应用名称", example = "沐辰应用")
    private String name;

    @Schema(description = "应用 Logo")
    private String logo;

    @Schema(description = "版本号", example = "1.0.0")
    private String version;

    @Schema(description = "默认租户编号", example = "1")
    private Long tenantId;

    @Schema(description = "CDN 地址")
    private String cdnUrl;

    @Schema(description = "分享配置")
    private Share share;

    @Schema(description = "主题配置")
    private Map<String, Object> theme;

    private Agreements agreements;

    @Data
    public static class Agreements {
        private String userAgreement;
        private String privacyPolicy;
        private String aboutUs;
    }

    @Data
    public static class Share {

        @Schema(description = "支持的分享方式")
        private List<String> methods;

        @Schema(description = "默认转发标题")
        private String title;

        @Schema(description = "默认转发图片")
        private String image;

        @Schema(description = "默认转发描述")
        private String desc;

        @Schema(description = "H5 链接地址")
        private String linkAddress;

    }

}
