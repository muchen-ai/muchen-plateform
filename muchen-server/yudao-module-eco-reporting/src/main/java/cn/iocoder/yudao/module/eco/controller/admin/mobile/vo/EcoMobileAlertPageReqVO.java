package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Schema(description = "移动端 - 风险预警分页 Request VO")
@Data
@EqualsAndHashCode(callSuper = true)
public class EcoMobileAlertPageReqVO extends PageParam {

    @Schema(description = "期次")
    private String periodValue;

    @Schema(description = "预警级别")
    private String level;
}
