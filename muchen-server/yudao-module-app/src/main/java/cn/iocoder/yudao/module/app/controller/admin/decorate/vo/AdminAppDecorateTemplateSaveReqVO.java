package cn.iocoder.yudao.module.app.controller.admin.decorate.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import javax.validation.constraints.NotBlank;
import java.util.Map;

@Schema(description = "管理后台 - 应用装修模板保存 Request VO")
@Data
@lombok.EqualsAndHashCode(callSuper = true)
public class AdminAppDecorateTemplateSaveReqVO extends TemplateRevision {

    @Schema(description = "模板名称", requiredMode = Schema.RequiredMode.REQUIRED, example = "默认首页")
    @NotBlank(message = "模板名称不能为空")
    @javax.validation.constraints.Size(max = 64)
    private String name;

    @Schema(description = "模板属性")
    private Map<String, Object> property;

    @Schema(description = "首页装修内容")
    private Map<String, Object> home;

    @Schema(description = "我的页面装修内容")
    private Map<String, Object> user;

}
