package cn.iocoder.yudao.module.eco.controller.admin.report.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.Valid;
import javax.validation.constraints.NotEmpty;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;
import java.util.List;

@Schema(description = "管理后台 - 批量接入填报 Request VO")
@Data
@Accessors(chain = true)
public class EcoReportIntakeReqVO {

    @NotNull(message = "任务不能为空")
    private Long taskId;

    @Valid
    @NotEmpty(message = "接入数据不能为空")
    @Size(max = 1000, message = "单次最多接入 1000 行数据")
    private List<EcoReportIntakeRowReqVO> rows;
}
