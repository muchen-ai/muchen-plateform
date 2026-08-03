package cn.iocoder.yudao.module.eco.service.mobile;

import cn.iocoder.yudao.framework.common.enums.CommonStatusEnum;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskDetailRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskPageReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.eco.service.access.EcoTaskScope;
import cn.iocoder.yudao.module.eco.service.attachment.EcoReportAttachmentService;
import cn.iocoder.yudao.module.eco.service.report.EcoReportService;
import cn.iocoder.yudao.module.eco.service.task.EcoTaskService;
import cn.iocoder.yudao.module.system.api.user.AdminUserApi;
import cn.iocoder.yudao.module.system.api.user.dto.AdminUserRespDTO;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import java.util.Collections;
import java.util.List;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 移动端填报适配服务，所有写入继续复用已校验的业务服务。 */
@Service
@Validated
public class EcoMobileReportServiceImpl implements EcoMobileReportService {

    @Resource
    private EcoTaskMapper taskMapper;
    @Resource
    private EcoTaskService taskService;
    @Resource
    private EcoReportService reportService;
    @Resource
    private EcoReportAttachmentService attachmentService;
    @Resource
    private EcoAccessService accessService;
    @Resource
    private AdminUserApi adminUserApi;

    @Override
    public PageResult<EcoMobileTaskRespVO> getMyTaskPage(Long userId, EcoMobileTaskPageReqVO reqVO) {
        Long deptId = scopedDeptId(userId);
        EcoTaskPageReqVO request = new EcoTaskPageReqVO();
        request.setPageNo(reqVO == null ? 1 : reqVO.getPageNo());
        request.setPageSize(reqVO == null ? 10 : reqVO.getPageSize());
        request.setPeriodValue(reqVO == null ? null : reqVO.getPeriodValue());
        request.setFrequency(reqVO == null ? null : reqVO.getFrequency());
        request.setStatus(reqVO == null ? null : reqVO.getStatus());
        request.setDeptId(deptId);
        PageResult<EcoTaskDO> page = taskService.getTaskPage(request);
        if (page == null) {
            return PageResult.empty();
        }
        return new PageResult<>(BeanUtils.toBean(page.getList(), EcoMobileTaskRespVO.class), page.getTotal());
    }

    @Override
    public EcoMobileTaskDetailRespVO getTask(Long userId, Long taskId) {
        EcoTaskDO task = taskMapper.selectById(taskId);
        if (task == null) {
            throw exception(ErrorCodeConstants.TASK_NOT_EXISTS);
        }
        accessService.requireTaskReadable(userId, new EcoTaskScope(task.getDeptId()));
        EcoMobileTaskDetailRespVO result = new EcoMobileTaskDetailRespVO();
        result.setTask(BeanUtils.toBean(task, EcoMobileTaskRespVO.class));
        result.setFields(BeanUtils.toBean(taskService.getTaskFields(taskId),
                cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskFieldRespVO.class));
        List<EcoReportDataDO> reports = reportService.getTaskReports(userId, taskId);
        result.setReports(BeanUtils.toBean(reports,
                cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportRespVO.class));
        result.setAttachments(BeanUtils.toBean(attachmentService.getTaskAttachments(userId, taskId),
                cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportAttachmentRespVO.class));
        return result;
    }

    @Override
    public void save(Long userId, EcoReportSaveReqVO reqVO) {
        reportService.saveDraft(userId, reqVO);
    }

    @Override
    public void submit(Long userId, Long taskId) {
        reportService.submit(userId, taskId);
    }

    @Override
    public Long uploadAttachment(Long userId, Long taskId, MultipartFile file) throws Exception {
        return attachmentService.upload(userId, taskId, file);
    }

    @Override
    public List<EcoReportAttachmentDO> getAttachments(Long userId, Long taskId) {
        return attachmentService.getTaskAttachments(userId, taskId);
    }

    @Override
    public void deleteAttachment(Long userId, Long attachmentId) throws Exception {
        attachmentService.delete(userId, attachmentId);
    }

    private Long scopedDeptId(Long userId) {
        if (userId == null) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
        if (accessService.isSystemAdmin(userId)) {
            return null;
        }
        AdminUserRespDTO user = adminUserApi.getUser(userId);
        if (user == null || user.getDeptId() == null || !CommonStatusEnum.isEnable(user.getStatus())) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
        return user.getDeptId();
    }
}
