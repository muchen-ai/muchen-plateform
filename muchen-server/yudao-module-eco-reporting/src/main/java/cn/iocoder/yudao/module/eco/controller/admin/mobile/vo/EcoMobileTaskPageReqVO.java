package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.EqualsAndHashCode;

@Schema(description = "移动端 - 我的填报任务分页 Request VO")
@Data
@EqualsAndHashCode(callSuper = true)
public class EcoMobileTaskPageReqVO extends PageParam {

    private String periodValue;
    private String frequency;
    private Integer status;
}
