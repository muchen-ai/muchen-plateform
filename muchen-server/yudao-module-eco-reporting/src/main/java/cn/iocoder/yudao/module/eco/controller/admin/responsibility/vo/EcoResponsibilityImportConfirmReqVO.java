package cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.Valid;
import javax.validation.constraints.NotEmpty;
import java.util.List;
import java.util.Map;

@Schema(description = "管理后台 - 确认责任清单导入")
@Data
@Accessors(chain = true)
public class EcoResponsibilityImportConfirmReqVO {

    @Valid
    @NotEmpty(message = "导入数据不能为空")
    private List<EcoResponsibilityImportRowReqVO> rows;

    @Schema(description = "原始部门名称到系统部门编号的映射")
    private Map<String, Long> deptMappings;
}
