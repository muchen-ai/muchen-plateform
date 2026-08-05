package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import java.util.Collections;
import java.util.List;

@Schema(description = "管理后台 - 批量接入预览 Response VO")
@Data
@Accessors(chain = true)
public class EcoReportIntakePreviewRespVO {

    private Long taskId;
    private Integer totalRows;
    private Integer validRows;
    private Boolean valid;
    private List<EcoReportIntakeRowRespVO> rows = Collections.emptyList();
    private List<String> errors = Collections.emptyList();
}
