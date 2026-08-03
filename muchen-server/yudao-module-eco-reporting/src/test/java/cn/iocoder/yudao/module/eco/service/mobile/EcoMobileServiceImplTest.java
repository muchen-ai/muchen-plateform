package cn.iocoder.yudao.module.eco.service.mobile;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileOverviewRespVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.system.dal.dataobject.dept.DeptDO;
import cn.iocoder.yudao.module.system.service.dept.DeptService;
import cn.iocoder.yudao.module.system.api.user.AdminUserApi;
import cn.iocoder.yudao.module.system.api.user.dto.AdminUserRespDTO;
import cn.iocoder.yudao.module.system.controller.admin.dept.vo.dept.DeptListReqVO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoMobileServiceImplTest {

    @Mock
    private EcoIndicatorMapper indicatorMapper;
    @Mock
    private EcoTaskMapper taskMapper;
    @Mock
    private DeptService deptService;
    @Mock
    private AdminUserApi adminUserApi;
    @Mock
    private EcoAccessService accessService;
    @InjectMocks
    private EcoMobileServiceImpl mobileService;

    @Test
    void reporterIndicatorPageIsScopedToCurrentDepartment() {
        long userId = 8L;
        when(accessService.isSystemAdmin(userId)).thenReturn(false);
        AdminUserRespDTO reporter = new AdminUserRespDTO();
        reporter.setId(userId);
        reporter.setDeptId(12L);
        reporter.setStatus(0);
        when(adminUserApi.getUser(userId)).thenReturn(reporter);
        EcoIndicatorDO indicator = new EcoIndicatorDO();
        indicator.setId(1L);
        when(indicatorMapper.selectPage(any(EcoIndicatorPageReqVO.class)))
                .thenReturn(new PageResult<>(Collections.singletonList(indicator), 1L));

        EcoMobileIndicatorPageReqVO request = new EcoMobileIndicatorPageReqVO();
        request.setPageNo(1);
        request.setPageSize(10);
        mobileService.getIndicatorPage(userId, request);

        ArgumentCaptor<EcoIndicatorPageReqVO> captor = ArgumentCaptor.forClass(EcoIndicatorPageReqVO.class);
        verify(indicatorMapper).selectPage(captor.capture());
        assertEquals(12L, captor.getValue().getDeptId());
    }

    @Test
    void overviewCalculatesSubmissionCompletionFromRealTasks() {
        long userId = 1L;
        when(accessService.isSystemAdmin(userId)).thenReturn(true);
        EcoIndicatorDO gdp = new EcoIndicatorDO();
        gdp.setId(1L);
        gdp.setName("地区生产总值");
        gdp.setCode("GDP");
        EcoIndicatorDO industry = new EcoIndicatorDO();
        industry.setId(2L);
        industry.setName("工业增加值");
        industry.setCode("INDUSTRY");
        when(indicatorMapper.selectPage(any(EcoIndicatorPageReqVO.class)))
                .thenReturn(new PageResult<>(Arrays.asList(gdp, industry), 2L));
        DeptDO dept = new DeptDO();
        dept.setId(12L);
        dept.setName("统计局");
        dept.setStatus(0);
        when(deptService.getDeptList(any(DeptListReqVO.class))).thenReturn(Collections.singletonList(dept));
        EcoTaskDO submittedTask = new EcoTaskDO();
        submittedTask.setId(101L);
        submittedTask.setDeptId(12L);
        submittedTask.setStatus(30);
        EcoTaskDO pendingTask = new EcoTaskDO();
        pendingTask.setId(102L);
        pendingTask.setDeptId(12L);
        pendingTask.setStatus(10);
        when(taskMapper.selectListByPeriod("2026-06", null)).thenReturn(Arrays.asList(submittedTask, pendingTask));

        EcoMobileOverviewRespVO overview = mobileService.getOverview(userId, "2026-06");

        assertEquals("2026-06", overview.getPeriodValue());
        assertEquals(2L, overview.getIndicatorCount());
        assertEquals(2, overview.getTaskCount());
        assertEquals(1, overview.getSubmittedTaskCount());
        assertEquals("50.00%", overview.getCompletionRate());
    }
}
