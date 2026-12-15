package cn.iocoder.yudao.module.feedback.controller.vo;

import cn.iocoder.yudao.framework.common.pojo.PageParam;
import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.validation.constraints.Max;
import javax.validation.constraints.Min;

@Data
@EqualsAndHashCode(callSuper = true)
public class FeedbackPageReqVO extends PageParam {

    @Min(0)
    @Max(2)
    private Integer status;
}
