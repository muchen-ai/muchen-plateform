package cn.iocoder.yudao.module.feedback.controller.vo;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.List;

@Data
public class FeedbackRespVO {

    private Long id;
    private Long memberId;
    private String content;
    private Integer status;
    private String reply;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;

    @JsonInclude(JsonInclude.Include.NON_NULL)
    private List<Long> attachmentIds;
}
