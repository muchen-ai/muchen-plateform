package cn.iocoder.yudao.module.eco.service.summary;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.summary.EcoSummaryResultDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.report.EcoReportDataMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.summary.EcoSummaryResultMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateMapper;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import cn.iocoder.yudao.module.system.api.dept.dto.DeptRespDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoSummaryServiceImplTest {

    @Mock private EcoAccessService accessService;
    @Mock private EcoSummaryResultMapper summaryMapper;
    @Mock private EcoTemplateMapper templateMapper;
    @Mock private EcoTemplateFieldMapper templateFieldMapper;
    @Mock private EcoTaskMapper taskMapper;
    @Mock private EcoTaskFieldMapper taskFieldMapper;
    @Mock private EcoReportDataMapper reportDataMapper;
    @Mock private EcoIndicatorMapper indicatorMapper;
    @Mock private DeptApi deptApi;

    private EcoSummaryServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new EcoSummaryServiceImpl();
        TestField.set(service, "accessService", accessService);
        TestField.set(service, "summaryMapper", summaryMapper);
        TestField.set(service, "templateMapper", templateMapper);
        TestField.set(service, "templateFieldMapper", templateFieldMapper);
        TestField.set(service, "taskMapper", taskMapper);
        TestField.set(service, "taskFieldMapper", taskFieldMapper);
        TestField.set(service, "reportDataMapper", reportDataMapper);
        TestField.set(service, "indicatorMapper", indicatorMapper);
        TestField.set(service, "deptApi", deptApi);
    }

    @Test
    void nonAdminCannotRecompute() {
        when(accessService.isSystemAdmin(7L)).thenReturn(false);

        assertThrows(ServiceException.class, () -> service.recompute(7L, 5L, "2026-06"));

        verify(templateMapper, never()).selectById(any());
    }

    @Test
    void recomputeAggregatesSubmittedValuesAndRecordsMissingDepartments() {
        when(accessService.isSystemAdmin(7L)).thenReturn(true);
        when(templateMapper.selectById(5L)).thenReturn(new EcoTemplateDO().setId(5L).setFrequency("MONTH"));
        when(templateFieldMapper.selectListByTemplateId(5L)).thenReturn(Collections.singletonList(
                new EcoTemplateFieldDO().setTemplateId(5L).setIndicatorId(10L).setAggregateRule("SUM")));
        when(indicatorMapper.selectById(10L)).thenReturn(new EcoIndicatorDO().setId(10L).setCode("GDP")
                .setName("地区生产总值").setUnit("亿元"));
        EcoTaskDO task1 = new EcoTaskDO().setId(1L).setTemplateId(5L).setDeptId(11L);
        EcoTaskDO task2 = new EcoTaskDO().setId(2L).setTemplateId(5L).setDeptId(12L);
        when(taskMapper.selectListByTemplateAndPeriod(5L, "2026-06")).thenReturn(Arrays.asList(task1, task2));
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Collections.singletonList(
                new EcoTaskFieldDO().setId(101L).setTaskId(1L).setIndicatorCode("GDP")));
        when(taskFieldMapper.selectListByTaskId(2L)).thenReturn(Collections.singletonList(
                new EcoTaskFieldDO().setId(102L).setTaskId(2L).setIndicatorCode("GDP")));
        when(reportDataMapper.selectByTaskAndField(1L, 101L)).thenReturn(new EcoReportDataDO().setValue("10"));
        when(reportDataMapper.selectByTaskAndField(2L, 102L)).thenReturn(null);
        when(deptApi.getDept(11L)).thenReturn(new DeptRespDTO().setId(11L).setName("统计局"));
        when(deptApi.getDept(12L)).thenReturn(new DeptRespDTO().setId(12L).setName("发改委"));
        when(summaryMapper.deleteByTemplateAndPeriod(5L, "2026-06")).thenReturn(0);

        service.recompute(7L, 5L, "2026-06");

        ArgumentCaptor<EcoSummaryResultDO> captor = ArgumentCaptor.forClass(EcoSummaryResultDO.class);
        verify(summaryMapper).insert(captor.capture());
        EcoSummaryResultDO result = captor.getValue();
        assertEquals(new BigDecimal("10"), result.getValue());
        assertEquals(1, result.getFilledCount());
        assertEquals(2, result.getTotalCount());
        assertEquals("发改委", result.getMissingDepts());
        verify(summaryMapper).deleteByTemplateAndPeriod(5L, "2026-06");
    }

    @Test
    void getResultsReturnsStoredRowsForAdmin() {
        when(accessService.isSystemAdmin(7L)).thenReturn(true);
        when(templateMapper.selectById(5L)).thenReturn(new EcoTemplateDO().setId(5L));
        EcoSummaryResultDO row = new EcoSummaryResultDO().setId(1L).setIndicatorCode("GDP");
        when(summaryMapper.selectListByTemplateAndPeriod(5L, "2026-06")).thenReturn(Collections.singletonList(row));

        assertEquals(Collections.singletonList(row), service.getResults(7L, 5L, "2026-06"));
    }

    private static final class TestField {
        static void set(Object target, String name, Object value) {
            try {
                java.lang.reflect.Field field = target.getClass().getDeclaredField(name);
                field.setAccessible(true);
                field.set(target, value);
            } catch (ReflectiveOperationException ex) {
                throw new AssertionError(ex);
            }
        }
    }
}
