package cn.iocoder.yudao.module.app.controller.admin.config.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import javax.validation.constraints.NotBlank;

@Schema(description = "管理后台 - 应用配置保存 Request VO")
@Data
public class AdminAppConfigSaveReqVO {

    @Schema(description = "应用名称", requiredMode = Schema.RequiredMode.REQUIRED, example = "沐辰应用")
    @NotBlank(message = "应用名称不能为空")
    private String name;

    @Schema(description = "应用 Logo")
    private String logo;

}
