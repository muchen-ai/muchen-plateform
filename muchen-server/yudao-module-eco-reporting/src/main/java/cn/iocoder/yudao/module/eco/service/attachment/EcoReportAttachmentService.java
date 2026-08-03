package cn.iocoder.yudao.module.eco.service.attachment;

import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/** 填报附件 Service。 */
public interface EcoReportAttachmentService {

    Long upload(Long userId, Long taskId, MultipartFile file) throws Exception;

    List<EcoReportAttachmentDO> getTaskAttachments(Long userId, Long taskId);

    void delete(Long userId, Long attachmentId) throws Exception;
}
