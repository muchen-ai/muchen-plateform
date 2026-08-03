package cn.iocoder.yudao.module.eco.service.mobile;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskDetailRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;

import org.springframework.web.multipart.MultipartFile;

import java.util.List;

public interface EcoMobileReportService {

    PageResult<EcoMobileTaskRespVO> getMyTaskPage(Long userId, EcoMobileTaskPageReqVO reqVO);

    EcoMobileTaskDetailRespVO getTask(Long userId, Long taskId);

    void save(Long userId, EcoReportSaveReqVO reqVO);

    void submit(Long userId, Long taskId);

    Long uploadAttachment(Long userId, Long taskId, MultipartFile file) throws Exception;

    List<EcoReportAttachmentDO> getAttachments(Long userId, Long taskId);

    void deleteAttachment(Long userId, Long attachmentId) throws Exception;
}
