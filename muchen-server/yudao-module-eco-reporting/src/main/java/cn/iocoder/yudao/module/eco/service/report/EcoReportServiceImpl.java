package cn.iocoder.yudao.module.eco.service.report;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.report.EcoReportDataMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.enums.EcoTaskStatusEnum;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.eco.service.access.EcoTaskScope;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 指标填报业务实现。 */
@Service
@Validated
public class EcoReportServiceImpl implements EcoReportService {

    @Resource private EcoTaskMapper taskMapper;
    @Resource private EcoTaskFieldMapper taskFieldMapper;
    @Resource private EcoReportDataMapper reportDataMapper;
    @Resource private EcoAccessService accessService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void saveDraft(Long userId, EcoReportSaveReqVO reqVO) {
        EcoTaskDO task = requireEditableTask(userId, reqVO == null ? null : reqVO.getTaskId());
        EcoTaskFieldDO field = reqVO == null || reqVO.getTaskFieldId() == null ? null : taskFieldMapper.selectById(reqVO.getTaskFieldId());
        if (field == null || !task.getId().equals(field.getTaskId())) {
            throw exception(ErrorCodeConstants.REPORT_DATA_NOT_EXISTS);
        }
        validateValue(field, reqVO.getValue());
        validateValue(field, reqVO.getForecastValue());
        if ((reqVO.getValue() != null && reqVO.getValue().length() > 255)
                || (reqVO.getForecastValue() != null && reqVO.getForecastValue().length() > 255)
                || (reqVO.getNote() != null && reqVO.getNote().length() > 500)) {
            throw exception(ErrorCodeConstants.REPORT_VALUE_INVALID);
        }
        EcoReportDataDO current = reportDataMapper.selectByTaskAndField(task.getId(), field.getId());
        EcoReportDataDO data = new EcoReportDataDO().setTaskId(task.getId()).setTaskFieldId(field.getId())
                .setValue(reqVO.getValue()).setForecastValue(reqVO.getForecastValue()).setNote(reqVO.getNote())
                .setFilledBy(userId).setFilledAt(LocalDateTime.now());
        if (current == null) {
            reportDataMapper.insert(data);
        } else {
            reportDataMapper.updateById(data.setId(current.getId()));
        }
        if (EcoTaskStatusEnum.PENDING.getStatus().equals(task.getStatus())
                || EcoTaskStatusEnum.RETURNED.getStatus().equals(task.getStatus())) {
            taskMapper.updateById(new EcoTaskDO().setId(task.getId()).setStatus(EcoTaskStatusEnum.DRAFT.getStatus()));
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void submit(Long userId, Long taskId) {
        EcoTaskDO task = requireEditableTask(userId, taskId);
        for (EcoTaskFieldDO field : safeFields(taskId)) {
            if (!Boolean.TRUE.equals(field.getRequired())) {
                continue;
            }
            EcoReportDataDO data = reportDataMapper.selectByTaskAndField(taskId, field.getId());
            if (data == null || StrUtil.isBlank(data.getValue())) {
                throw exception(ErrorCodeConstants.REPORT_REQUIRED_FIELD_MISSING);
            }
        }
        taskMapper.updateById(new EcoTaskDO().setId(taskId).setStatus(EcoTaskStatusEnum.SUBMITTED.getStatus())
                .setSubmittedBy(userId).setSubmittedAt(LocalDateTime.now()));
    }

    @Override
    public List<EcoReportDataDO> getTaskReports(Long userId, Long taskId) {
        EcoTaskDO task = taskMapper.selectById(taskId);
        if (task == null) {
            throw exception(ErrorCodeConstants.TASK_NOT_EXISTS);
        }
        accessService.requireTaskReadable(userId, new EcoTaskScope(task.getDeptId()));
        List<EcoReportDataDO> result = reportDataMapper.selectListByTaskId(taskId);
        return result == null ? Collections.emptyList() : result;
    }

    private EcoTaskDO requireEditableTask(Long userId, Long taskId) {
        EcoTaskDO task = taskId == null ? null : taskMapper.selectById(taskId);
        if (task == null) {
            throw exception(ErrorCodeConstants.TASK_NOT_EXISTS);
        }
        accessService.requireTaskWritable(userId, new EcoTaskScope(task.getDeptId()));
        if (!EcoTaskStatusEnum.PENDING.getStatus().equals(task.getStatus())
                && !EcoTaskStatusEnum.DRAFT.getStatus().equals(task.getStatus())
                && !EcoTaskStatusEnum.RETURNED.getStatus().equals(task.getStatus())) {
            throw exception(ErrorCodeConstants.TASK_STATUS_INVALID);
        }
        return task;
    }

    @Override
    public void validateValue(EcoTaskFieldDO field, String value) {
        if (StrUtil.isBlank(value)) {
            return;
        }
        if ("TEXT".equalsIgnoreCase(field.getDataType())) {
            return;
        }
        try {
            BigDecimal number = new BigDecimal(value);
            if (field.getMinValue() != null && number.compareTo(field.getMinValue()) < 0) {
                throw exception(ErrorCodeConstants.REPORT_VALUE_INVALID);
            }
            if (field.getMaxValue() != null && number.compareTo(field.getMaxValue()) > 0) {
                throw exception(ErrorCodeConstants.REPORT_VALUE_INVALID);
            }
        } catch (NumberFormatException ex) {
            throw exception(ErrorCodeConstants.REPORT_VALUE_INVALID);
        }
    }

    private List<EcoTaskFieldDO> safeFields(Long taskId) {
        List<EcoTaskFieldDO> fields = taskFieldMapper.selectListByTaskId(taskId);
        return fields == null ? Collections.emptyList() : fields;
    }
}
