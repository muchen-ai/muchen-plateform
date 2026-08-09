package cn.iocoder.yudao.module.eco.service.collection;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoTaskGenerateReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityFrequencyDO;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoResponsibilityFrequencyMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoResponsibilityMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.task.EcoTaskService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoCollectionPlanServiceImplTest {

    @Mock private EcoResponsibilityFrequencyMapper frequencyMapper;
    @Mock private EcoResponsibilityMapper responsibilityMapper;
    @Mock private EcoTaskService taskService;
    @InjectMocks private EcoCollectionPlanServiceImpl service;

    @Test
    void saveRejectsUnknownResponsibility() {
        when(responsibilityMapper.selectById(9L)).thenReturn(null);

        ServiceException exception = assertThrows(ServiceException.class,
                () -> service.savePlan(new EcoCollectionPlanSaveReqVO().setResponsibilityId(9L)
                        .setFrequency("quarter").setDeadlineOffsetDays(5).setAutoGenerate(true)));

        assertEquals(ErrorCodeConstants.COLLECTION_PLAN_RESPONSIBILITY_NOT_EXISTS.getCode(), exception.getCode());
        verify(frequencyMapper, never()).insert(any(EcoResponsibilityFrequencyDO.class));
    }

    @Test
    void saveNormalizesFrequencyAndUpdatesExistingRule() {
        when(responsibilityMapper.selectById(9L)).thenReturn(new EcoResponsibilityDO().setId(9L));
        when(frequencyMapper.selectByIdentity(9L, "quarter")).thenReturn(new EcoResponsibilityFrequencyDO().setId(3L));

        Long id = service.savePlan(new EcoCollectionPlanSaveReqVO().setResponsibilityId(9L)
                .setFrequency(" 季度 ").setDeadlineOffsetDays(8).setAutoGenerate(true));

        assertEquals(3L, id);
        verify(frequencyMapper).updateById(any(EcoResponsibilityFrequencyDO.class));
        verify(frequencyMapper, never()).insert(any(EcoResponsibilityFrequencyDO.class));
    }

    @Test
    void saveNormalizesQuarterUpdateFrequencyFromResponsibilityWorkbook() {
        when(responsibilityMapper.selectById(9L)).thenReturn(new EcoResponsibilityDO().setId(9L));
        when(frequencyMapper.selectByIdentity(9L, "quarter")).thenReturn(null);

        service.savePlan(new EcoCollectionPlanSaveReqVO().setResponsibilityId(9L)
                .setFrequency("季度更新").setDeadlineOffsetDays(5).setAutoGenerate(true));

        verify(frequencyMapper).insert(any(EcoResponsibilityFrequencyDO.class));
    }

    @Test
    void generateCreatesOneTaskPerDepartmentAndSkipsDuplicate() {
        when(frequencyMapper.selectListByFrequency("quarter")).thenReturn(Arrays.asList(
                new EcoResponsibilityFrequencyDO().setId(1L).setResponsibilityId(11L).setFrequency("quarter")
                        .setAutoGenerate(true).setStatus(0),
                new EcoResponsibilityFrequencyDO().setId(2L).setResponsibilityId(12L).setFrequency("quarter")
                        .setAutoGenerate(true).setStatus(0)));
        when(responsibilityMapper.selectById(11L)).thenReturn(new EcoResponsibilityDO().setId(11L).setDeptId(101L));
        when(responsibilityMapper.selectById(12L)).thenReturn(new EcoResponsibilityDO().setId(12L).setDeptId(101L));
        doAnswer(invocation -> {
            if (((cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskSaveReqVO) invocation.getArgument(0)).getDeptId() == 101L) {
                return 31L;
            }
            return 32L;
        }).when(taskService).createTask(any());

        EcoTaskGenerateResult result = service.generateTasks(new EcoTaskGenerateReqVO().setTemplateId(5L)
                .setFrequency("季度").setPeriodValue("2026-Q3").setDeadline(LocalDateTime.now().plusDays(5)));

        assertEquals(1, result.getGenerated());
        assertEquals(0, result.getSkipped());
        assertEquals(1, result.getDepartmentCount());
        verify(taskService).createTask(any());
    }

    @Test
    void generateIgnoresDisabledOrManualPlans() {
        when(frequencyMapper.selectListByFrequency("month")).thenReturn(Arrays.asList(
                new EcoResponsibilityFrequencyDO().setId(1L).setResponsibilityId(11L).setFrequency("month")
                        .setAutoGenerate(false).setStatus(0),
                new EcoResponsibilityFrequencyDO().setId(2L).setResponsibilityId(12L).setFrequency("month")
                        .setAutoGenerate(true).setStatus(1)));
        EcoTaskGenerateResult result = service.generateTasks(new EcoTaskGenerateReqVO().setTemplateId(5L)
                .setFrequency("month").setPeriodValue("2026-08").setDeadline(LocalDateTime.now().plusDays(5)));

        assertEquals(0, result.getGenerated());
        assertEquals(0, result.getDepartmentCount());
        verify(taskService, never()).createTask(any());
    }

    @Test
    void generateRejectsInvalidPeriod() {
        EcoTaskGenerateReqVO request = new EcoTaskGenerateReqVO().setTemplateId(5L)
                .setFrequency("quarter").setPeriodValue("2026-3").setDeadline(LocalDateTime.now().plusDays(5));

        ServiceException exception = assertThrows(ServiceException.class, () -> service.generateTasks(request));

        assertEquals(ErrorCodeConstants.COLLECTION_PLAN_PERIOD_INVALID.getCode(), exception.getCode());
        verify(frequencyMapper, never()).selectListByFrequency(any());
    }
}
