package cn.iocoder.yudao.module.feedback.controller.vo;

import lombok.Data;

import javax.validation.constraints.NotNull;
import javax.validation.constraints.Positive;

@Data
public class FeedbackAcceptReqVO {

    @NotNull(message = "反馈编号不能为空")
    @Positive
    private Long id;
}
