package cn.iocoder.yudao.module.feedback.controller.vo;

import lombok.Data;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Positive;
import javax.validation.constraints.Size;
import java.util.List;

@Data
public class FeedbackCreateReqVO {

    @NotBlank(message = "提交标识不能为空")
    @Size(max = 64, message = "提交标识最多 64 个字符")
    private String requestId;

    @NotBlank(message = "请填写反馈内容")
    @Size(max = 1000, message = "反馈内容最多 1000 个字符")
    private String content;

    @Size(max = 3, message = "最多上传 3 张图片")
    private List<@NotNull @Positive Long> attachmentIds;
}
