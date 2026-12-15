package cn.iocoder.yudao.module.app.controller.app.decorate.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.Map;

@Schema(description = "用户 APP - 装修模板 Response VO")
@Data
public class AppDecorateTemplateRespVO {

    @Schema(description = "模板编号", example = "1")
    private Long id;

    private Integer version;

    private Boolean canRestore;

    @Schema(description = "模板名称", example = "默认首页")
    private String name;

    @Schema(description = "是否启用", example = "true")
    private Boolean used;

    @Schema(description = "模板属性")
    private Map<String, Object> property;

    @Schema(description = "首页装修内容")
    private Map<String, Object> home;

    @Schema(description = "我的页面装修内容")
    private Map<String, Object> user;

}
