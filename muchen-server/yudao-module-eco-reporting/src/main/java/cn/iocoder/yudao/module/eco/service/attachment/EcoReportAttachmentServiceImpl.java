package cn.iocoder.yudao.module.eco.service.attachment;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.mysql.attachment.EcoReportAttachmentMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.eco.service.access.EcoTaskScope;
import cn.iocoder.yudao.module.infra.dal.dataobject.file.FileDO;
import cn.iocoder.yudao.module.infra.dal.mysql.file.FileMapper;
import cn.iocoder.yudao.module.infra.service.file.FileService;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 填报附件业务实现。 */
@Service
@Validated
public class EcoReportAttachmentServiceImpl implements EcoReportAttachmentService {

    private static final long MAX_SIZE = 10 * 1024 * 1024;
    private static final String[] ALLOWED_TYPES = {"pdf", "xls", "xlsx", "doc", "docx", "png", "jpg", "jpeg", "zip"};

    @Resource private EcoTaskMapper taskMapper;
    @Resource private EcoReportAttachmentMapper attachmentMapper;
    @Resource private FileMapper fileMapper;
    @Resource private FileService fileService;
    @Resource private EcoAccessService accessService;

    @Override
    public Long upload(Long userId, Long taskId, MultipartFile file) throws Exception {
        EcoTaskDO task = requireTask(userId, taskId, true);
        if (file == null || file.isEmpty()) {
            throw exception(ErrorCodeConstants.ATTACHMENT_NOT_EXISTS);
        }
        if (file.getSize() > MAX_SIZE) {
            throw exception(ErrorCodeConstants.ATTACHMENT_SIZE_EXCEEDED);
        }
        String name = file.getOriginalFilename();
        String extension = StrUtil.subAfter(name, '.', true);
        extension = extension == null ? null : extension.toLowerCase(Locale.ROOT);
        if (StrUtil.isBlank(extension) || !contains(ALLOWED_TYPES, extension)) {
            throw exception(ErrorCodeConstants.ATTACHMENT_TYPE_NOT_SUPPORTED);
        }
        String url = fileService.createFile(file.getBytes(), name, "eco/report/" + taskId, file.getContentType());
        FileDO storedFile = fileMapper.selectOne(new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<FileDO>()
                .eq(FileDO::getUrl, url));
        if (storedFile == null) {
            throw exception(ErrorCodeConstants.ATTACHMENT_NOT_EXISTS);
        }
        EcoReportAttachmentDO attachment = new EcoReportAttachmentDO().setTaskId(taskId).setFileId(storedFile.getId())
                .setFileName(name).setFileSize(file.getSize()).setFileType(file.getContentType())
                .setUploadedBy(userId).setUploadedAt(LocalDateTime.now());
        attachmentMapper.insert(attachment);
        return attachment.getId();
    }

    @Override
    public List<EcoReportAttachmentDO> getTaskAttachments(Long userId, Long taskId) {
        requireTask(userId, taskId, false);
        List<EcoReportAttachmentDO> result = attachmentMapper.selectListByTaskId(taskId);
        return result == null ? Collections.emptyList() : result;
    }

    @Override
    public void delete(Long userId, Long attachmentId) throws Exception {
        EcoReportAttachmentDO attachment = attachmentMapper.selectById(attachmentId);
        if (attachment == null) {
            throw exception(ErrorCodeConstants.ATTACHMENT_NOT_EXISTS);
        }
        requireTask(userId, attachment.getTaskId(), true);
        fileService.deleteFile(attachment.getFileId());
        attachmentMapper.deleteById(attachmentId);
    }

    private EcoTaskDO requireTask(Long userId, Long taskId, boolean writable) {
        EcoTaskDO task = taskId == null ? null : taskMapper.selectById(taskId);
        if (task == null) {
            throw exception(ErrorCodeConstants.TASK_NOT_EXISTS);
        }
        EcoTaskScope scope = new EcoTaskScope(task.getDeptId());
        if (writable) {
            accessService.requireTaskWritable(userId, scope);
        } else {
            accessService.requireTaskReadable(userId, scope);
        }
        return task;
    }

    private boolean contains(String[] values, String value) {
        for (String item : values) {
            if (item.equals(value)) {
                return true;
            }
        }
        return false;
    }
}
