package cn.iocoder.yudao.module.app.controller.admin.config.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import cn.iocoder.yudao.module.app.controller.app.config.vo.AppConfigRespVO;
import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;
import java.util.Map;

@Schema(description = "管理后台 - 应用配置保存 Request VO")
@Data
public class AdminAppConfigSaveReqVO {

    @Schema(description = "应用名称", requiredMode = Schema.RequiredMode.REQUIRED, example = "沐辰应用")
    @NotBlank(message = "应用名称不能为空")
    @Size(max = 64)
    private String name;

    @Schema(description = "应用 Logo")
    @Size(max = 512)
    private String logo;

    @Size(max = 512)
    private String cdnUrl;

    private Map<String, Object> theme;
    private AppConfigRespVO.Share share;
    private AppConfigRespVO.Agreements agreements;

}
