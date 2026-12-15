package cn.iocoder.yudao.module.feedback.controller.vo;

import lombok.Data;
import lombok.EqualsAndHashCode;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.Size;

@Data
@EqualsAndHashCode(callSuper = true)
public class FeedbackReplyReqVO extends FeedbackAcceptReqVO {

    @NotBlank(message = "请填写回复内容")
    @Size(max = 1000, message = "回复内容最多 1000 个字符")
    private String reply;
}
