package cn.iocoder.yudao.module.eco.service.mobile;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.enums.CommonStatusEnum;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileBriefRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileAlertPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileAlertRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileDepartmentRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileIndicatorRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileOverviewRespVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.enums.EcoTaskStatusEnum;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.system.api.user.AdminUserApi;
import cn.iocoder.yudao.module.system.api.user.dto.AdminUserRespDTO;
import cn.iocoder.yudao.module.system.controller.admin.dept.vo.dept.DeptListReqVO;
import cn.iocoder.yudao.module.system.dal.dataobject.dept.DeptDO;
import cn.iocoder.yudao.module.system.service.dept.DeptService;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 移动端只读总览服务，复用 eco 业务表，不维护第二套统计口径。 */
@Service
@Validated
public class EcoMobileServiceImpl implements EcoMobileService {

    private static final int HEADLINE_LIMIT = 4;

    @Resource
    private EcoIndicatorMapper indicatorMapper;
    @Resource
    private EcoTaskMapper taskMapper;
    @Resource
    private EcoAccessService accessService;
    @Resource
    private AdminUserApi adminUserApi;
    @Resource
    private DeptService deptService;

    @Override
    public EcoMobileOverviewRespVO getOverview(Long userId, String periodValue) {
        validatePeriod(periodValue);
        Visibility visibility = visibility(userId);
        PageResult<EcoIndicatorDO> indicators = indicatorMapper.selectPage(indicatorRequest(visibility.deptId, HEADLINE_LIMIT));
        List<EcoTaskDO> tasks = safeTasks(periodValue, visibility.deptId);
        List<DeptDO> departments = visibleDepartments(visibility);
        int submitted = countSubmitted(tasks);
        EcoMobileOverviewRespVO result = new EcoMobileOverviewRespVO();
        result.setPeriodValue(periodValue);
        result.setIndicatorCount(indicators == null || indicators.getTotal() == null ? 0L : indicators.getTotal());
        result.setDepartmentCount(departments.size());
        result.setTaskCount(tasks.size());
        result.setSubmittedTaskCount(submitted);
        result.setCompletionRate(rate(submitted, tasks.size()));
        result.setInsight("当前期次已汇总 " + result.getIndicatorCount() + " 项指标，填报完成率 " + result.getCompletionRate() + "。" );
        result.setHeadlineIndicators(toIndicatorVOs(indicators == null ? Collections.emptyList() : indicators.getList(), deptMap(departments)));
        result.setDepartments(toDepartmentVOs(departments, tasks));
        return result;
    }

    @Override
    public PageResult<EcoMobileIndicatorRespVO> getIndicatorPage(Long userId, EcoMobileIndicatorPageReqVO reqVO) {
        Visibility visibility = visibility(userId);
        EcoIndicatorPageReqVO request = indicatorRequest(visibility.deptId, reqVO == null ? 10 : reqVO.getPageSize());
        if (reqVO != null) {
            request.setPageNo(reqVO.getPageNo());
            request.setName(reqVO.getName());
            request.setCode(reqVO.getCode());
            request.setStatus(reqVO.getStatus());
        }
        PageResult<EcoIndicatorDO> page = indicatorMapper.selectPage(request);
        List<EcoIndicatorDO> rows = page == null || page.getList() == null ? Collections.emptyList() : page.getList();
        return new PageResult<>(toIndicatorVOs(rows, deptMap(visibleDepartments(visibility))), page == null ? 0L : page.getTotal());
    }

    @Override
    public EcoMobileIndicatorRespVO getIndicator(Long userId, String code, String periodValue) {
        visibility(userId);
        if (StrUtil.isBlank(code)) {
            throw exception(ErrorCodeConstants.INDICATOR_NOT_EXISTS);
        }
        EcoIndicatorDO indicator = indicatorMapper.selectByCode(code);
        if (indicator == null || !isVisibleIndicator(userId, indicator.getDeptId())) {
            throw exception(ErrorCodeConstants.INDICATOR_NOT_EXISTS);
        }
        return toIndicatorVOs(Collections.singletonList(indicator), Collections.emptyMap()).get(0);
    }

    @Override
    public List<EcoMobileDepartmentRespVO> getDepartmentList(Long userId, String periodValue) {
        validatePeriod(periodValue);
        Visibility visibility = visibility(userId);
        return toDepartmentVOs(visibleDepartments(visibility), safeTasks(periodValue, visibility.deptId));
    }

    @Override
    public EcoMobileDepartmentRespVO getDepartment(Long userId, Long deptId, String periodValue) {
        validatePeriod(periodValue);
        Visibility visibility = visibility(userId);
        if (deptId == null || (!visibility.systemAdmin && !deptId.equals(visibility.deptId))) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
        DeptDO dept = deptService.getDept(deptId);
        if (dept == null || !CommonStatusEnum.isEnable(dept.getStatus())) {
            throw exception(ErrorCodeConstants.TASK_DEPT_NOT_EXISTS);
        }
        return toDepartmentVOs(Collections.singletonList(dept), safeTasks(periodValue, deptId)).get(0);
    }

    @Override
    public EcoMobileBriefRespVO getBrief(Long userId, String periodValue) {
        EcoMobileOverviewRespVO overview = getOverview(userId, periodValue);
        EcoMobileBriefRespVO result = new EcoMobileBriefRespVO();
        result.setPeriodValue(periodValue);
        result.setTitle(periodValue + " 区域指标数据简报");
        result.setSummary(overview.getInsight() + " 数据来自已提交的填报任务，当前版本不使用模型生成结论。" );
        result.setGeneratedAt(LocalDateTime.now());
        return result;
    }

    @Override
    public PageResult<EcoMobileAlertRespVO> getAlertPage(Long userId, EcoMobileAlertPageReqVO reqVO) {
        validatePeriod(reqVO == null ? null : reqVO.getPeriodValue());
        visibility(userId);
        // 风险预警暂未建立独立持久化表。没有可核验依据时返回空页，不生成虚假风险。
        return PageResult.empty();
    }

    @Override
    public EcoMobileAlertRespVO getAlert(Long userId, Long id, String periodValue) {
        validatePeriod(periodValue);
        visibility(userId);
        throw exception(ErrorCodeConstants.MOBILE_ALERT_NOT_EXISTS);
    }

    private Visibility visibility(Long userId) {
        if (userId == null) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
        if (accessService.isSystemAdmin(userId)) {
            return new Visibility(true, null);
        }
        AdminUserRespDTO user = adminUserApi.getUser(userId);
        if (user == null || user.getDeptId() == null || !CommonStatusEnum.isEnable(user.getStatus())) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
        return new Visibility(false, user.getDeptId());
    }

    private List<DeptDO> visibleDepartments(Visibility visibility) {
        if (!visibility.systemAdmin) {
            DeptDO dept = deptService.getDept(visibility.deptId);
            return dept == null ? Collections.emptyList() : Collections.singletonList(dept);
        }
        DeptListReqVO request = new DeptListReqVO();
        request.setStatus(CommonStatusEnum.ENABLE.getStatus());
        List<DeptDO> departments = deptService.getDeptList(request);
        return departments == null ? Collections.emptyList() : departments;
    }

    private List<EcoTaskDO> safeTasks(String periodValue, Long deptId) {
        List<EcoTaskDO> tasks = taskMapper.selectListByPeriod(periodValue, deptId);
        return tasks == null ? Collections.emptyList() : tasks;
    }

    private boolean isVisibleIndicator(Long userId, Long deptId) {
        Visibility visibility = visibility(userId);
        return visibility.systemAdmin || (deptId != null && deptId.equals(visibility.deptId));
    }

    private EcoIndicatorPageReqVO indicatorRequest(Long deptId, int pageSize) {
        EcoIndicatorPageReqVO request = new EcoIndicatorPageReqVO();
        request.setPageNo(1);
        request.setPageSize(Math.max(1, Math.min(pageSize, 200)));
        request.setDeptId(deptId);
        request.setStatus(CommonStatusEnum.ENABLE.getStatus());
        return request;
    }

    private Map<Long, DeptDO> deptMap(List<DeptDO> departments) {
        Map<Long, DeptDO> result = new HashMap<>();
        for (DeptDO dept : departments) {
            if (dept != null && dept.getId() != null) {
                result.put(dept.getId(), dept);
            }
        }
        return result;
    }

    private List<EcoMobileIndicatorRespVO> toIndicatorVOs(List<EcoIndicatorDO> rows, Map<Long, DeptDO> departments) {
        List<EcoMobileIndicatorRespVO> result = new ArrayList<>();
        for (EcoIndicatorDO row : rows) {
            EcoMobileIndicatorRespVO vo = new EcoMobileIndicatorRespVO();
            vo.setId(row.getId());
            vo.setName(row.getName());
            vo.setCode(row.getCode());
            vo.setUnit(row.getUnit());
            vo.setDataType(row.getDataType());
            vo.setDeptId(row.getDeptId());
            vo.setStatus(row.getStatus());
            DeptDO dept = departments.get(row.getDeptId());
            vo.setDeptName(dept == null ? null : dept.getName());
            result.add(vo);
        }
        return result;
    }

    private List<EcoMobileDepartmentRespVO> toDepartmentVOs(List<DeptDO> departments, List<EcoTaskDO> tasks) {
        List<EcoMobileDepartmentRespVO> result = new ArrayList<>();
        for (DeptDO dept : departments) {
            List<EcoTaskDO> departmentTasks = tasks.stream()
                    .filter(task -> dept.getId().equals(task.getDeptId())).collect(Collectors.toList());
            int submitted = countSubmitted(departmentTasks);
            EcoMobileDepartmentRespVO vo = new EcoMobileDepartmentRespVO();
            vo.setId(dept.getId());
            vo.setName(dept.getName());
            vo.setIndicatorCount(0);
            vo.setTaskCount(departmentTasks.size());
            vo.setSubmittedTaskCount(submitted);
            vo.setCompletionRate(rate(submitted, departmentTasks.size()));
            result.add(vo);
        }
        return result;
    }

    private int countSubmitted(List<EcoTaskDO> tasks) {
        return (int) tasks.stream().filter(task -> task.getStatus() != null
                && (task.getStatus().equals(EcoTaskStatusEnum.SUBMITTED.getStatus())
                || task.getStatus().equals(EcoTaskStatusEnum.REVIEWING.getStatus())
                || task.getStatus().equals(EcoTaskStatusEnum.COMPLETED.getStatus()))).count();
    }

    private String rate(int numerator, int denominator) {
        if (denominator == 0) {
            return "0.00%";
        }
        return BigDecimal.valueOf(numerator).multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(denominator), 2, RoundingMode.HALF_UP) + "%";
    }

    private void validatePeriod(String periodValue) {
        if (StrUtil.isBlank(periodValue) || !periodValue.matches("\\d{4}-(0[1-9]|1[0-2])")) {
            throw exception(ErrorCodeConstants.SUMMARY_PERIOD_INVALID);
        }
    }

    private static final class Visibility {
        private final boolean systemAdmin;
        private final Long deptId;

        private Visibility(boolean systemAdmin, Long deptId) {
            this.systemAdmin = systemAdmin;
            this.deptId = deptId;
        }
    }
}
