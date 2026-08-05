package cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import java.util.ArrayList;
import java.util.List;

@Schema(description = "管理后台 - 责任清单导入预览")
@Data
@Accessors(chain = true)
public class EcoResponsibilityImportPreviewRespVO {

    private Integer total = 0;
    private Integer validCount = 0;
    private Integer errorCount = 0;
    private List<EcoResponsibilityImportRowReqVO> validRows = new ArrayList<>();
    private List<ImportError> errors = new ArrayList<>();

    @Data
    @Accessors(chain = true)
    public static class ImportError {
        private Integer rowNumber;
        private String deptName;
        private String primaryIndicatorName;
        private String message;
    }
}
