package cn.iocoder.yudao.module.feedback.controller.app;

import cn.iocoder.yudao.framework.apilog.core.annotation.ApiAccessLog;
import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.feedback.controller.FeedbackImageResponse;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackCreateReqVO;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackPageReqVO;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackRespVO;
import cn.iocoder.yudao.module.feedback.service.FeedbackService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import javax.validation.Valid;
import java.io.IOException;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

@Tag(name = "用户 App - 意见反馈")
@RestController
@ConditionalOnProperty(name = "muchen.feedback.enabled", havingValue = "true", matchIfMissing = true)
@RequestMapping("/feedback")
@Validated
public class AppFeedbackController {

    @Resource
    private FeedbackService feedbackService;

    @PostMapping("/create")
    @Operation(summary = "提交反馈")
    @ApiAccessLog(requestEnable = false)
    public CommonResult<Long> create(@Valid @RequestBody FeedbackCreateReqVO req) {
        return success(feedbackService.create(getLoginUserId(), req));
    }

    @PostMapping("/upload")
    @Operation(summary = "上传反馈图片")
    public CommonResult<Long> upload(@RequestParam("file") MultipartFile file) throws IOException {
        return success(feedbackService.upload(getLoginUserId(), file));
    }

    @GetMapping("/page")
    @Operation(summary = "查询我的反馈")
    public CommonResult<PageResult<FeedbackRespVO>> getPage(@Valid FeedbackPageReqVO params) {
        long memberId = getLoginUserId();
        return success(feedbackService.getPage(memberId, params));
    }

    @GetMapping("/get")
    @Operation(summary = "查看我的反馈")
    public CommonResult<FeedbackRespVO> get(@RequestParam("id") Long id) {
        long memberId = getLoginUserId();
        return success(feedbackService.get(memberId, id));
    }

    @GetMapping("/attachment")
    @Operation(summary = "查看我的反馈图片")
    public ResponseEntity<byte[]> getAttachment(@RequestParam("id") Long id) {
        long memberId = getLoginUserId();
        return FeedbackImageResponse.from(feedbackService.getAttachment(memberId, id));
    }
}
