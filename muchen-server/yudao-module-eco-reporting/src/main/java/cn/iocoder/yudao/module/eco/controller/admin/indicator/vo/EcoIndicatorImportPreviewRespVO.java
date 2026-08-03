package cn.iocoder.yudao.module.eco.controller.admin.indicator.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import java.util.ArrayList;
import java.util.List;

@Schema(description = "管理后台 - 指标导入预览 Response VO")
@Data
@Accessors(chain = true)
public class EcoIndicatorImportPreviewRespVO {

    private Integer total;
    private Integer validCount;
    private Integer errorCount;
    private List<EcoIndicatorSaveReqVO> validRows = new ArrayList<>();
    private List<ImportError> errors = new ArrayList<>();

    @Data
    @Accessors(chain = true)
    public static class ImportError {
        private Integer rowNumber;
        private String code;
        private String message;
    }
}
