package cn.iocoder.yudao.module.eco.service.task;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateMapper;
import cn.iocoder.yudao.module.eco.enums.EcoTaskStatusEnum;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import cn.iocoder.yudao.module.system.api.dept.dto.DeptRespDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.regex.Pattern;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 填报任务业务实现。 */
@Service
@Validated
public class EcoTaskServiceImpl implements EcoTaskService {

    private static final Pattern MONTH = Pattern.compile("\\d{4}-(0[1-9]|1[0-2])");
    private static final Pattern DAY = Pattern.compile("\\d{4}-(0[1-9]|1[0-2])-([0-2]\\d|3[01])");
    private static final Pattern QUARTER = Pattern.compile("\\d{4}-Q[1-4]");
    private static final Pattern HALF_YEAR = Pattern.compile("\\d{4}-H[12]");
    private static final Pattern YEAR = Pattern.compile("\\d{4}");

    @Resource private EcoTaskMapper taskMapper;
    @Resource private EcoTaskFieldMapper taskFieldMapper;
    @Resource private EcoTemplateMapper templateMapper;
    @Resource private EcoTemplateFieldMapper templateFieldMapper;
    @Resource private EcoIndicatorMapper indicatorMapper;
    @Resource private DeptApi deptApi;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createTask(EcoTaskSaveReqVO reqVO) {
        validateRequest(reqVO);
        validateTemplate(reqVO.getTemplateId(), reqVO.getFrequency());
        validateDepartment(reqVO.getDeptId());
        if (taskMapper.selectByIdentity(reqVO.getTemplateId(), reqVO.getDeptId(), reqVO.getPeriodValue()) != null) {
            throw exception(ErrorCodeConstants.TASK_DUPLICATE);
        }
        EcoTaskDO task = new EcoTaskDO().setTemplateId(reqVO.getTemplateId()).setDeptId(reqVO.getDeptId())
                .setFrequency(reqVO.getFrequency()).setPeriodValue(reqVO.getPeriodValue())
                .setStatus(EcoTaskStatusEnum.PENDING.getStatus()).setDeadline(reqVO.getDeadline())
                .setDescription(reqVO.getDescription()).setReporterNote(reqVO.getReporterNote())
                .setReporterName(reqVO.getReporterName()).setAuditorName(reqVO.getAuditorName());
        taskMapper.insert(task);
        for (EcoTemplateFieldDO templateField : safeTemplateFields(reqVO.getTemplateId())) {
            EcoIndicatorDO indicator = indicatorMapper.selectById(templateField.getIndicatorId());
            if (indicator == null || indicator.getStatus() == null || indicator.getStatus() != 0) {
                throw exception(ErrorCodeConstants.TASK_FIELD_INVALID);
            }
            taskFieldMapper.insert(new EcoTaskFieldDO().setTaskId(task.getId()).setIndicatorName(indicator.getName())
                    .setIndicatorCode(indicator.getCode()).setUnit(indicator.getUnit()).setDataType(indicator.getDataType())
                    .setIndicatorDeptId(indicator.getDeptId()).setMinValue(indicator.getMinValue())
                    .setMaxValue(indicator.getMaxValue()).setSort(templateField.getSort())
                    .setRequired(templateField.getRequired()));
        }
        return task.getId();
    }

    @Override
    public EcoTaskDO getTask(Long id) {
        return id == null ? null : taskMapper.selectById(id);
    }

    @Override
    public PageResult<EcoTaskDO> getTaskPage(EcoTaskPageReqVO reqVO) {
        return taskMapper.selectPage(reqVO);
    }

    @Override
    public List<EcoTaskFieldDO> getTaskFields(Long taskId) {
        if (taskId == null || taskMapper.selectById(taskId) == null) {
            throw exception(ErrorCodeConstants.TASK_NOT_EXISTS);
        }
        List<EcoTaskFieldDO> fields = taskFieldMapper.selectListByTaskId(taskId);
        return fields == null ? Collections.emptyList() : fields;
    }

    @Override
    public void revokeTask(Long id) {
        EcoTaskDO task = validateTask(id);
        if (!EcoTaskStatusEnum.PENDING.getStatus().equals(task.getStatus())
                && !EcoTaskStatusEnum.DRAFT.getStatus().equals(task.getStatus())
                && !EcoTaskStatusEnum.RETURNED.getStatus().equals(task.getStatus())) {
            throw exception(ErrorCodeConstants.TASK_STATUS_INVALID);
        }
        taskMapper.updateById(new EcoTaskDO().setId(id).setStatus(EcoTaskStatusEnum.REVOKED.getStatus()));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void approveTask(Long id, Long reviewerId) {
        EcoTaskDO task = requireReviewableTask(id);
        taskMapper.updateById(new EcoTaskDO().setId(task.getId())
                .setStatus(EcoTaskStatusEnum.COMPLETED.getStatus())
                .setAcceptedBy(reviewerId)
                .setAcceptedAt(LocalDateTime.now())
                .setReturnReason(null));
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void returnTask(Long id, Long reviewerId, String returnReason) {
        if (StrUtil.isBlank(returnReason)) {
            throw exception(ErrorCodeConstants.TASK_RETURN_REASON_REQUIRED);
        }
        EcoTaskDO task = requireReviewableTask(id);
        taskMapper.updateById(new EcoTaskDO().setId(task.getId())
                .setStatus(EcoTaskStatusEnum.RETURNED.getStatus())
                .setAcceptedBy(reviewerId)
                .setAcceptedAt(LocalDateTime.now())
                .setReturnReason(returnReason.trim()));
    }

    private void validateRequest(EcoTaskSaveReqVO reqVO) {
        if (reqVO == null || StrUtil.isBlank(reqVO.getFrequency()) || StrUtil.isBlank(reqVO.getPeriodValue())
                || reqVO.getDeadline() == null || reqVO.getTemplateId() == null || reqVO.getDeptId() == null) {
            throw exception(ErrorCodeConstants.TASK_PERIOD_INVALID);
        }
        String frequency = reqVO.getFrequency().toLowerCase();
        boolean validPeriod = ("day".equals(frequency) && DAY.matcher(reqVO.getPeriodValue()).matches())
                || ("month".equals(frequency) && MONTH.matcher(reqVO.getPeriodValue()).matches())
                || ("quarter".equals(frequency) && QUARTER.matcher(reqVO.getPeriodValue()).matches())
                || ("half-year".equals(frequency) && HALF_YEAR.matcher(reqVO.getPeriodValue()).matches())
                || ("year".equals(frequency) && YEAR.matcher(reqVO.getPeriodValue()).matches());
        if (!validPeriod) {
            throw exception(ErrorCodeConstants.TASK_PERIOD_INVALID);
        }
        if (!reqVO.getDeadline().isAfter(LocalDateTime.now())) {
            throw exception(ErrorCodeConstants.TASK_DEADLINE_INVALID);
        }
    }

    private EcoTemplateDO validateTemplate(Long id, String frequency) {
        EcoTemplateDO template = templateMapper.selectById(id);
        if (template == null || template.getStatus() == null || template.getStatus() != 0
                || !frequency.equalsIgnoreCase(template.getFrequency())) {
            throw exception(ErrorCodeConstants.TASK_TEMPLATE_INVALID);
        }
        return template;
    }

    private void validateDepartment(Long deptId) {
        DeptRespDTO dept = deptApi.getDept(deptId);
        if (dept == null || dept.getStatus() == null || dept.getStatus() != 0) {
            throw exception(ErrorCodeConstants.TASK_DEPT_NOT_EXISTS);
        }
    }

    private EcoTaskDO validateTask(Long id) {
        EcoTaskDO task = id == null ? null : taskMapper.selectById(id);
        if (task == null) {
            throw exception(ErrorCodeConstants.TASK_NOT_EXISTS);
        }
        return task;
    }

    private EcoTaskDO requireReviewableTask(Long id) {
        EcoTaskDO task = validateTask(id);
        if (!EcoTaskStatusEnum.SUBMITTED.getStatus().equals(task.getStatus())
                && !EcoTaskStatusEnum.REVIEWING.getStatus().equals(task.getStatus())) {
            throw exception(ErrorCodeConstants.TASK_STATUS_INVALID);
        }
        return task;
    }

    private List<EcoTemplateFieldDO> safeTemplateFields(Long templateId) {
        List<EcoTemplateFieldDO> fields = templateFieldMapper.selectListByTemplateId(templateId);
        return fields == null ? Collections.emptyList() : fields;
    }
}
