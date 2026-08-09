package cn.iocoder.yudao.module.eco.service.report;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakePreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakeReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakeRowReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakeRowRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.enums.EcoTaskStatusEnum;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.eco.service.access.EcoTaskScope;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/**
 * 受控的填报数据接入服务。
 *
 * <p>接入只接受任务字段快照中的值，确认时复用页面保存服务，避免绕过任务权限、字段校验和审计字段。</p>
 */
@Service
@Validated
public class EcoReportIntakeServiceImpl implements EcoReportIntakeService {

    private static final int MAX_INTAKE_ROWS = 1000;
    private static final int MAX_VALUE_LENGTH = 255;
    private static final int MAX_NOTE_LENGTH = 500;

    @Resource private EcoTaskMapper taskMapper;
    @Resource private EcoTaskFieldMapper taskFieldMapper;
    @Resource private EcoAccessService accessService;
    @Resource private EcoReportService reportService;

    @Override
    public EcoReportIntakePreviewRespVO preview(Long userId, EcoReportIntakeReqVO reqVO) {
        EcoTaskDO task = requireWritableTask(userId, reqVO == null ? null : reqVO.getTaskId());
        List<EcoReportIntakeRowReqVO> inputRows = reqVO == null || reqVO.getRows() == null
                ? Collections.emptyList() : reqVO.getRows();
        if (inputRows.isEmpty()) {
            throw exception(ErrorCodeConstants.REPORT_INTAKE_INVALID);
        }
        if (inputRows.size() > MAX_INTAKE_ROWS) {
            throw exception(ErrorCodeConstants.REPORT_INTAKE_INVALID);
        }

        Map<Long, EcoTaskFieldDO> fields = fieldMap(task.getId());
        Set<Long> seen = new HashSet<>();
        List<EcoReportIntakeRowRespVO> acceptedRows = new ArrayList<>();
        List<String> errors = new ArrayList<>();
        for (EcoReportIntakeRowReqVO row : inputRows) {
            if (row == null || row.getTaskFieldId() == null) {
                errors.add("存在缺少字段编号的接入行");
                continue;
            }
            Long fieldId = row.getTaskFieldId();
            if (!seen.add(fieldId)) {
                errors.add("字段 " + fieldId + " 重复接入");
                continue;
            }
            EcoTaskFieldDO field = fields.get(fieldId);
            if (field == null) {
                errors.add("字段 " + fieldId + " 不属于当前任务");
                continue;
            }
            try {
                reportService.validateValue(field, row.getValue());
                reportService.validateValue(field, row.getForecastValue());
                validateLength(row);
                acceptedRows.add(new EcoReportIntakeRowRespVO().setTaskFieldId(fieldId)
                        .setIndicatorName(field.getIndicatorName()).setIndicatorCode(field.getIndicatorCode())
                        .setUnit(field.getUnit()).setValue(row.getValue())
                        .setForecastValue(row.getForecastValue()).setNote(row.getNote()));
            } catch (ServiceException ex) {
                errors.add("指标 " + displayName(field) + " 的填报值格式或范围不正确");
            }
        }
        return new EcoReportIntakePreviewRespVO().setTaskId(task.getId())
                .setTotalRows(inputRows.size()).setValidRows(acceptedRows.size())
                .setValid(errors.isEmpty()).setRows(acceptedRows).setErrors(errors);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void confirm(Long userId, EcoReportIntakeReqVO reqVO) {
        EcoReportIntakePreviewRespVO preview = preview(userId, reqVO);
        if (!Boolean.TRUE.equals(preview.getValid())) {
            throw exception(ErrorCodeConstants.REPORT_INTAKE_INVALID);
        }
        for (EcoReportIntakeRowReqVO row : reqVO.getRows()) {
            reportService.saveDraft(userId, new EcoReportSaveReqVO().setTaskId(reqVO.getTaskId())
                    .setTaskFieldId(row.getTaskFieldId()).setValue(row.getValue())
                    .setForecastValue(row.getForecastValue()).setNote(row.getNote()));
        }
    }

    private EcoTaskDO requireWritableTask(Long userId, Long taskId) {
        EcoTaskDO task = taskId == null ? null : taskMapper.selectById(taskId);
        if (task == null) {
            throw exception(ErrorCodeConstants.TASK_NOT_EXISTS);
        }
        accessService.requireTaskWritable(userId, new EcoTaskScope(task.getDeptId()));
        Integer status = task.getStatus();
        if (!EcoTaskStatusEnum.PENDING.getStatus().equals(status)
                && !EcoTaskStatusEnum.DRAFT.getStatus().equals(status)
                && !EcoTaskStatusEnum.RETURNED.getStatus().equals(status)) {
            throw exception(ErrorCodeConstants.TASK_STATUS_INVALID);
        }
        return task;
    }

    private Map<Long, EcoTaskFieldDO> fieldMap(Long taskId) {
        List<EcoTaskFieldDO> fields = taskFieldMapper.selectListByTaskId(taskId);
        Map<Long, EcoTaskFieldDO> result = new HashMap<>();
        if (fields != null) {
            for (EcoTaskFieldDO field : fields) {
                if (field != null && field.getId() != null) {
                    result.put(field.getId(), field);
                }
            }
        }
        return result;
    }

    private String displayName(EcoTaskFieldDO field) {
        return StrUtil.isBlank(field.getIndicatorName()) ? field.getIndicatorCode() : field.getIndicatorName();
    }

    private void validateLength(EcoReportIntakeRowReqVO row) {
        if ((row.getValue() != null && row.getValue().length() > MAX_VALUE_LENGTH)
                || (row.getForecastValue() != null && row.getForecastValue().length() > MAX_VALUE_LENGTH)
                || (row.getNote() != null && row.getNote().length() > MAX_NOTE_LENGTH)) {
            throw exception(ErrorCodeConstants.REPORT_VALUE_INVALID);
        }
    }
}
