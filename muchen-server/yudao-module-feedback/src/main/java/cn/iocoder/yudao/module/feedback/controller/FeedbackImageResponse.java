package cn.iocoder.yudao.module.feedback.controller;

import cn.iocoder.yudao.module.feedback.dal.dataobject.FeedbackAttachmentDO;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;

public class FeedbackImageResponse {

    public static ResponseEntity<byte[]> from(FeedbackAttachmentDO image) {
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(image.getMediaType()))
                .cacheControl(CacheControl.noStore())
                .header("X-Content-Type-Options", "nosniff")
                .body(image.getContent());
    }
}
