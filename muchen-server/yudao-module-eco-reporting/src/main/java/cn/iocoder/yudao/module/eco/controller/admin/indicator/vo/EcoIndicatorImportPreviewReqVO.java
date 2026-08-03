package cn.iocoder.yudao.module.eco.controller.admin.indicator.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.Valid;
import javax.validation.constraints.NotEmpty;
import java.util.List;

@Schema(description = "管理后台 - 指标导入预览 Request VO")
@Data
@Accessors(chain = true)
public class EcoIndicatorImportPreviewReqVO {

    @Schema(description = "导入行")
    @NotEmpty(message = "导入数据不能为空")
    @Valid
    private List<EcoIndicatorSaveReqVO> rows;
}
