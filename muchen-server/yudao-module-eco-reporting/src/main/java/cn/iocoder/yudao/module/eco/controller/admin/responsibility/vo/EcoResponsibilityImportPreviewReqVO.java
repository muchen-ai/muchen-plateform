package cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.Valid;
import javax.validation.constraints.NotEmpty;
import java.util.List;

@Schema(description = "管理后台 - 数据责任清单导入预览 Request VO")
@Data
@Accessors(chain = true)
public class EcoResponsibilityImportPreviewReqVO {

    @Schema(description = "责任清单行")
    @NotEmpty(message = "导入数据不能为空")
    @Valid
    private List<EcoResponsibilityImportRowReqVO> rows;
}
