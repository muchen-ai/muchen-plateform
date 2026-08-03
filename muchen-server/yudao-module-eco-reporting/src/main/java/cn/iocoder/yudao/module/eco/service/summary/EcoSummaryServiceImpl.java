package cn.iocoder.yudao.module.eco.service.summary;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.summary.EcoSummaryResultDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.report.EcoReportDataMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.summary.EcoSummaryResultMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import cn.iocoder.yudao.module.system.api.dept.dto.DeptRespDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 区域指标汇总业务实现。 */
@Service
@Validated
public class EcoSummaryServiceImpl implements EcoSummaryService {

    private static final String DEFAULT_RULE = "SUM";

    @Resource private EcoAccessService accessService;
    @Resource private EcoSummaryResultMapper summaryMapper;
    @Resource private EcoTemplateMapper templateMapper;
    @Resource private EcoTemplateFieldMapper templateFieldMapper;
    @Resource private EcoTaskMapper taskMapper;
    @Resource private EcoTaskFieldMapper taskFieldMapper;
    @Resource private EcoReportDataMapper reportDataMapper;
    @Resource private EcoIndicatorMapper indicatorMapper;
    @Resource private DeptApi deptApi;

    @Override
    public List<EcoSummaryResultDO> getResults(Long userId, Long templateId, String periodValue) {
        requireAdmin(userId);
        validateRequest(templateId, periodValue);
        List<EcoSummaryResultDO> result = summaryMapper.selectListByTemplateAndPeriod(templateId, periodValue);
        return result == null ? Collections.emptyList() : result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void recompute(Long userId, Long templateId, String periodValue) {
        requireAdmin(userId);
        EcoTemplateDO template = validateRequest(templateId, periodValue);
        List<EcoTaskDO> tasks = safeTasks(templateId, periodValue);
        List<EcoTemplateFieldDO> fields = safeTemplateFields(templateId);
        List<EcoSummaryResultDO> results = new ArrayList<>();
        LocalDateTime computedAt = LocalDateTime.now();
        for (EcoTemplateFieldDO field : fields) {
            EcoIndicatorDO indicator = indicatorMapper.selectById(field.getIndicatorId());
            if (indicator == null || StrUtil.isBlank(indicator.getCode())) {
                continue;
            }
            String rule = StrUtil.blankToDefault(field.getAggregateRule(), DEFAULT_RULE).toUpperCase(Locale.ROOT);
            if ("IGNORE".equals(rule)) {
                continue;
            }
            List<TaskValue> values = collectValues(tasks, indicator.getCode());
            int filledCount = (int) values.stream().filter(TaskValue::isFilled).count();
            List<BigDecimal> numbers = values.stream().map(TaskValue::number).filter(value -> value != null).collect(Collectors.toList());
            BigDecimal aggregate = aggregate(rule, numbers, filledCount, field.getAggregateFixedValue());
            List<String> missingDepts = values.stream().filter(value -> !value.isFilled()).map(TaskValue::departmentName)
                    .filter(StrUtil::isNotBlank).collect(Collectors.toList());
            results.add(new EcoSummaryResultDO().setTemplateId(templateId).setFrequency(template.getFrequency())
                    .setPeriodValue(periodValue).setIndicatorCode(indicator.getCode()).setIndicatorName(indicator.getName())
                    .setUnit(indicator.getUnit()).setAggregateRule(rule).setValue(aggregate)
                    .setFilledCount(filledCount).setTotalCount(tasks.size())
                    .setMissingDepts(String.join(",", missingDepts)).setComputedAt(computedAt).setComputedBy(userId));
        }
        summaryMapper.deleteByTemplateAndPeriod(templateId, periodValue);
        results.forEach(summaryMapper::insert);
    }

    private List<TaskValue> collectValues(List<EcoTaskDO> tasks, String indicatorCode) {
        List<TaskValue> values = new ArrayList<>();
        for (EcoTaskDO task : tasks) {
            EcoTaskFieldDO field = safeFields(task.getId()).stream()
                    .filter(item -> indicatorCode.equals(item.getIndicatorCode())).findFirst().orElse(null);
            EcoReportDataDO report = field == null ? null : reportDataMapper.selectByTaskAndField(task.getId(), field.getId());
            String rawValue = report == null ? null : report.getValue();
            values.add(new TaskValue(rawValue, toDepartmentName(task.getDeptId())));
        }
        return values;
    }

    private BigDecimal aggregate(String rule, List<BigDecimal> values, int filledCount, BigDecimal fixedValue) {
        if ("FIXED".equals(rule)) {
            if (fixedValue == null) {
                throw exception(ErrorCodeConstants.SUMMARY_RULE_NOT_SUPPORTED);
            }
            return fixedValue;
        }
        if ("COUNT".equals(rule)) {
            return BigDecimal.valueOf(filledCount);
        }
        if (values.isEmpty()) {
            return null;
        }
        switch (rule) {
            case "SUM":
                return values.stream().reduce(BigDecimal.ZERO, BigDecimal::add);
            case "AVG":
                return values.stream().reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(values.size()), 6, RoundingMode.HALF_UP);
            case "MIN":
                return values.stream().min(BigDecimal::compareTo).orElse(null);
            case "MAX":
                return values.stream().max(BigDecimal::compareTo).orElse(null);
            default:
                throw exception(ErrorCodeConstants.SUMMARY_RULE_NOT_SUPPORTED);
        }
    }

    private EcoTemplateDO validateRequest(Long templateId, String periodValue) {
        if (templateId == null || StrUtil.isBlank(periodValue)) {
            throw exception(ErrorCodeConstants.SUMMARY_PERIOD_INVALID);
        }
        EcoTemplateDO template = templateMapper.selectById(templateId);
        if (template == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        return template;
    }

    private void requireAdmin(Long userId) {
        if (!accessService.isSystemAdmin(userId)) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
    }

    private List<EcoTaskDO> safeTasks(Long templateId, String periodValue) {
        List<EcoTaskDO> result = taskMapper.selectListByTemplateAndPeriod(templateId, periodValue);
        return result == null ? Collections.emptyList() : result;
    }

    private List<EcoTemplateFieldDO> safeTemplateFields(Long templateId) {
        List<EcoTemplateFieldDO> result = templateFieldMapper.selectListByTemplateId(templateId);
        return result == null ? Collections.emptyList() : result;
    }

    private List<EcoTaskFieldDO> safeFields(Long taskId) {
        List<EcoTaskFieldDO> result = taskFieldMapper.selectListByTaskId(taskId);
        return result == null ? Collections.emptyList() : result;
    }

    private String toDepartmentName(Long deptId) {
        if (deptId == null) {
            return "未知部门";
        }
        DeptRespDTO dept = deptApi.getDept(deptId);
        return dept == null || StrUtil.isBlank(dept.getName()) ? String.valueOf(deptId) : dept.getName();
    }

    private static final class TaskValue {
        private final String raw;
        private final String departmentName;

        private TaskValue(String raw, String departmentName) {
            this.raw = raw;
            this.departmentName = departmentName;
        }

        private boolean isFilled() {
            return StrUtil.isNotBlank(raw);
        }

        private BigDecimal number() {
            if (!isFilled()) {
                return null;
            }
            try {
                return new BigDecimal(raw.trim());
            } catch (NumberFormatException ignored) {
                return null;
            }
        }

        private String departmentName() {
            return departmentName;
        }
    }
}
