package cn.iocoder.yudao.module.eco.service.collection;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoTaskGenerateReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityFrequencyDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoTopicDO;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoResponsibilityFrequencyMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoResponsibilityMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoTopicMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.task.EcoTaskService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 采集计划配置与按期次生成任务。 */
@Service
@Validated
public class EcoCollectionPlanServiceImpl implements EcoCollectionPlanService {

    private static final String TRIGGER_CALENDAR = "CALENDAR";
    private static final Pattern DAY = Pattern.compile("\\d{4}-[01]\\d-[0-3]\\d");
    private static final Pattern MONTH = Pattern.compile("\\d{4}-(0[1-9]|1[0-2])");
    private static final Pattern QUARTER = Pattern.compile("\\d{4}-Q[1-4]");
    private static final Pattern HALF_YEAR = Pattern.compile("\\d{4}-H[12]");
    private static final Pattern YEAR = Pattern.compile("\\d{4}");

    @Resource private EcoResponsibilityFrequencyMapper frequencyMapper;
    @Resource private EcoResponsibilityMapper responsibilityMapper;
    @Resource private EcoTopicMapper topicMapper;
    @Resource private EcoTaskService taskService;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long savePlan(EcoCollectionPlanSaveReqVO reqVO) {
        if (reqVO == null || reqVO.getResponsibilityId() == null) {
            throw exception(ErrorCodeConstants.COLLECTION_PLAN_INVALID);
        }
        EcoResponsibilityDO responsibility = responsibilityMapper.selectById(reqVO.getResponsibilityId());
        if (responsibility == null) {
            throw exception(ErrorCodeConstants.COLLECTION_PLAN_RESPONSIBILITY_NOT_EXISTS);
        }
        String frequency = normalizeFrequency(reqVO.getFrequency());
        if (frequency == null) {
            throw exception(ErrorCodeConstants.COLLECTION_PLAN_INVALID);
        }
        int deadlineOffset = reqVO.getDeadlineOffsetDays() == null ? 5 : reqVO.getDeadlineOffsetDays();
        if (deadlineOffset < 0 || deadlineOffset > 31) {
            throw exception(ErrorCodeConstants.COLLECTION_PLAN_INVALID);
        }
        EcoResponsibilityFrequencyDO existing = reqVO.getId() == null
                ? frequencyMapper.selectByIdentity(reqVO.getResponsibilityId(), frequency)
                : frequencyMapper.selectById(reqVO.getId());
        EcoResponsibilityFrequencyDO plan = new EcoResponsibilityFrequencyDO()
                .setResponsibilityId(reqVO.getResponsibilityId()).setFrequency(frequency)
                .setTriggerMode(TRIGGER_CALENDAR).setDeadlineOffsetDays(deadlineOffset)
                .setAutoGenerate(reqVO.getAutoGenerate() == null || reqVO.getAutoGenerate())
                .setStatus(reqVO.getStatus() == null ? 0 : reqVO.getStatus());
        if (existing == null) {
            frequencyMapper.insert(plan);
            return plan.getId();
        }
        plan.setId(existing.getId());
        frequencyMapper.updateById(plan);
        return existing.getId();
    }

    @Override
    public PageResult<EcoCollectionPlanRespVO> getPlanPage(EcoCollectionPlanPageReqVO reqVO) {
        EcoCollectionPlanPageReqVO request = reqVO == null ? new EcoCollectionPlanPageReqVO() : reqVO;
        if (request.getFrequency() != null) {
            request.setFrequency(normalizeFrequency(request.getFrequency()));
        }
        PageResult<EcoResponsibilityFrequencyDO> page = frequencyMapper.selectPage(request);
        List<EcoCollectionPlanRespVO> result = new ArrayList<>();
        for (EcoResponsibilityFrequencyDO plan : page == null || page.getList() == null
                ? Collections.<EcoResponsibilityFrequencyDO>emptyList() : page.getList()) {
            EcoResponsibilityDO responsibility = responsibilityMapper.selectById(plan.getResponsibilityId());
            if (responsibility == null) {
                continue;
            }
            EcoCollectionPlanRespVO response = new EcoCollectionPlanRespVO()
                    .setId(plan.getId()).setResponsibilityId(plan.getResponsibilityId())
                    .setSourceDeptName(responsibility.getSourceDeptName())
                    .setPrimaryIndicatorName(responsibility.getPrimaryIndicatorName())
                    .setSecondaryIndicatorName(responsibility.getSecondaryIndicatorName())
                    .setFrequency(plan.getFrequency()).setTriggerMode(plan.getTriggerMode())
                    .setDeadlineOffsetDays(plan.getDeadlineOffsetDays()).setAutoGenerate(plan.getAutoGenerate())
                    .setStatus(plan.getStatus());
            if (responsibility.getTopicId() != null) {
                EcoTopicDO topic = topicMapper.selectById(responsibility.getTopicId());
                response.setTopicName(topic == null ? null : topic.getName());
            }
            result.add(response);
        }
        return new PageResult<>(result, page == null || page.getTotal() == null ? 0L : page.getTotal());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public EcoTaskGenerateResult generateTasks(EcoTaskGenerateReqVO reqVO) {
        validateGenerateRequest(reqVO);
        String frequency = normalizeFrequency(reqVO.getFrequency());
        List<EcoResponsibilityFrequencyDO> plans = frequencyMapper.selectListByFrequency(frequency);
        Set<Long> departments = new LinkedHashSet<>();
        Map<Long, EcoResponsibilityDO> responsibilities = new LinkedHashMap<>();
        for (EcoResponsibilityFrequencyDO plan : plans == null ? Collections.<EcoResponsibilityFrequencyDO>emptyList() : plans) {
            if (!Boolean.TRUE.equals(plan.getAutoGenerate()) || !Integer.valueOf(0).equals(plan.getStatus())) {
                continue;
            }
            EcoResponsibilityDO responsibility = responsibilityMapper.selectById(plan.getResponsibilityId());
            if (responsibility != null && responsibility.getDeptId() != null) {
                departments.add(responsibility.getDeptId());
                responsibilities.putIfAbsent(responsibility.getDeptId(), responsibility);
            }
        }
        EcoTaskGenerateResult result = new EcoTaskGenerateResult().setDepartmentCount(departments.size());
        for (EcoResponsibilityDO responsibility : responsibilities.values()) {
            try {
                taskService.createTask(new EcoTaskSaveReqVO().setTemplateId(reqVO.getTemplateId())
                        .setDeptId(responsibility.getDeptId()).setFrequency(frequency)
                        .setPeriodValue(reqVO.getPeriodValue()).setDeadline(reqVO.getDeadline())
                        .setDescription("按采集计划自动生成"));
                result.setGenerated(result.getGenerated() + 1);
            } catch (ServiceException ex) {
                if (ErrorCodeConstants.TASK_DUPLICATE.getCode().equals(ex.getCode())) {
                    result.setSkipped(result.getSkipped() + 1);
                    continue;
                }
                throw ex;
            }
        }
        return result;
    }

    private void validateGenerateRequest(EcoTaskGenerateReqVO reqVO) {
        if (reqVO == null || reqVO.getTemplateId() == null || StrUtil.isBlank(reqVO.getFrequency())
                || StrUtil.isBlank(reqVO.getPeriodValue()) || reqVO.getDeadline() == null) {
            throw exception(ErrorCodeConstants.COLLECTION_PLAN_INVALID);
        }
        String frequency = normalizeFrequency(reqVO.getFrequency());
        if (frequency == null || !validPeriod(frequency, reqVO.getPeriodValue())
                || !reqVO.getDeadline().isAfter(LocalDateTime.now())) {
            throw exception(ErrorCodeConstants.COLLECTION_PLAN_PERIOD_INVALID);
        }
    }

    private static boolean validPeriod(String frequency, String period) {
        if ("day".equals(frequency)) return DAY.matcher(period).matches();
        if ("month".equals(frequency)) return MONTH.matcher(period).matches();
        if ("quarter".equals(frequency)) return QUARTER.matcher(period).matches();
        if ("half-year".equals(frequency)) return HALF_YEAR.matcher(period).matches();
        return "year".equals(frequency) && YEAR.matcher(period).matches();
    }

    private static String normalizeFrequency(String value) {
        if (StrUtil.isBlank(value)) return null;
        String normalized = value.trim().toLowerCase();
        if ("每天".equals(normalized) || "daily".equals(normalized) || "day".equals(normalized)) return "day";
        if ("月度".equals(normalized) || "monthly".equals(normalized) || "month".equals(normalized)) return "month";
        if ("季度".equals(normalized) || "季度更新".equals(normalized)
                || "quarterly".equals(normalized) || "quarter".equals(normalized)) return "quarter";
        if ("半年度".equals(normalized) || "half-year".equals(normalized) || "half_year".equals(normalized)) return "half-year";
        if ("年度".equals(normalized) || "yearly".equals(normalized) || "year".equals(normalized)) return "year";
        return null;
    }
}
