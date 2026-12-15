package cn.iocoder.yudao.module.feedback.controller.admin;

import cn.iocoder.yudao.framework.apilog.core.annotation.ApiAccessLog;
import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.feedback.controller.FeedbackImageResponse;
import cn.iocoder.yudao.module.feedback.controller.vo.*;
import cn.iocoder.yudao.module.feedback.service.FeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import javax.annotation.Resource;
import javax.validation.Valid;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "管理后台 - 意见反馈")
@RestController
@ConditionalOnProperty(name = "muchen.feedback.enabled", havingValue = "true", matchIfMissing = true)
@RequestMapping("/feedback")
@Validated
public class FeedbackController {

    @Resource
    private FeedbackService feedbackService;

    @GetMapping("/page")
    @Operation(summary = "分页查询反馈")
    @PreAuthorize("@ss.hasPermission('feedback:ticket:query')")
    public CommonResult<PageResult<FeedbackRespVO>> getPage(@Valid FeedbackPageReqVO params) {
        return success(feedbackService.getPage(null, params));
    }

    @GetMapping("/get")
    @Operation(summary = "获取反馈详情")
    @PreAuthorize("@ss.hasPermission('feedback:ticket:query')")
    public CommonResult<FeedbackRespVO> get(@RequestParam("id") Long id) {
        return success(feedbackService.get(null, id));
    }

    @GetMapping("/attachment")
    @Operation(summary = "查看反馈图片")
    @PreAuthorize("@ss.hasPermission('feedback:ticket:query')")
    public ResponseEntity<byte[]> getAttachment(@RequestParam("id") Long id) {
        return FeedbackImageResponse.from(feedbackService.getAttachment(null, id));
    }

    @PutMapping("/accept")
    @Operation(summary = "受理反馈")
    @PreAuthorize("@ss.hasPermission('feedback:ticket:accept')")
    public CommonResult<Boolean> accept(@Valid @RequestBody FeedbackAcceptReqVO req) {
        feedbackService.accept(req.getId());
        return success(true);
    }

    @PutMapping("/reply")
    @Operation(summary = "回复反馈")
    @PreAuthorize("@ss.hasPermission('feedback:ticket:reply')")
    @ApiAccessLog(requestEnable = false)
    public CommonResult<Boolean> reply(@Valid @RequestBody FeedbackReplyReqVO req) {
        feedbackService.reply(req.getId(), req.getReply());
        return success(true);
    }
}
