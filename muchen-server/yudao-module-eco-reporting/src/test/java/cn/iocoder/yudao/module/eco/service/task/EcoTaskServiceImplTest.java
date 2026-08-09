package cn.iocoder.yudao.module.eco.service.task;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateMapper;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.enums.EcoTaskStatusEnum;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import cn.iocoder.yudao.module.system.api.dept.dto.DeptRespDTO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoTaskServiceImplTest {

    @Mock private EcoTaskMapper taskMapper;
    @Mock private EcoTaskFieldMapper taskFieldMapper;
    @Mock private EcoTemplateMapper templateMapper;
    @Mock private EcoTemplateFieldMapper templateFieldMapper;
    @Mock private EcoIndicatorMapper indicatorMapper;
    @Mock private DeptApi deptApi;
    @InjectMocks private EcoTaskServiceImpl service;

    @Test
    void createRejectsInvalidPeriod() {
        EcoTaskSaveReqVO request = validRequest().setPeriodValue("2026-6");

        ServiceException exception = assertThrows(ServiceException.class, () -> service.createTask(request));

        assertEquals(ErrorCodeConstants.TASK_PERIOD_INVALID.getCode(), exception.getCode());
        verify(taskMapper, never()).insert(any(EcoTaskDO.class));
    }

    @Test
    void createAcceptsDailyAndHalfYearPeriods() {
        prepareDependencies("day");
        when(taskMapper.selectByIdentity(2L, 3L, "2026-08-09")).thenReturn(null);
        doAnswer(invocation -> {
            ((EcoTaskDO) invocation.getArgument(0)).setId(10L);
            return 1;
        }).when(taskMapper).insert(any(EcoTaskDO.class));

        service.createTask(validRequest().setFrequency("day").setPeriodValue("2026-08-09"));

        prepareDependencies("half-year");
        when(taskMapper.selectByIdentity(2L, 3L, "2026-H2")).thenReturn(null);
        service.createTask(validRequest().setFrequency("half-year").setPeriodValue("2026-H2"));

        verify(taskMapper, org.mockito.Mockito.times(2)).insert(any(EcoTaskDO.class));
    }

    @Test
    void createRejectsDuplicateTaskIdentity() {
        prepareValidDependencies();
        when(taskMapper.selectByIdentity(2L, 3L, "2026-06")).thenReturn(new EcoTaskDO().setId(9L));

        ServiceException exception = assertThrows(ServiceException.class, () -> service.createTask(validRequest()));

        assertEquals(ErrorCodeConstants.TASK_DUPLICATE.getCode(), exception.getCode());
    }

    @Test
    void createCopiesTemplateFieldsAsSnapshots() {
        prepareValidDependencies();
        when(taskMapper.selectByIdentity(2L, 3L, "2026-06")).thenReturn(null);
        when(templateFieldMapper.selectListByTemplateId(2L)).thenReturn(Collections.singletonList(
                new EcoTemplateFieldDO().setIndicatorId(5L).setSort(1).setRequired(true)));
        when(indicatorMapper.selectById(5L)).thenReturn(new EcoIndicatorDO().setId(5L).setName("地区生产总值")
                .setCode("GDP").setUnit("亿元").setDataType("DECIMAL").setDeptId(2L).setStatus(0));
        doAnswer(invocation -> {
            ((EcoTaskDO) invocation.getArgument(0)).setId(10L);
            return 1;
        }).when(taskMapper).insert(any(EcoTaskDO.class));

        Long taskId = service.createTask(validRequest());

        assertEquals(10L, taskId);
        verify(taskFieldMapper).insert(any(cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO.class));
    }

    @Test
    void revokeRejectsSubmittedTask() {
        when(taskMapper.selectById(10L)).thenReturn(new EcoTaskDO().setId(10L).setStatus(30));

        ServiceException exception = assertThrows(ServiceException.class, () -> service.revokeTask(10L));

        assertEquals(ErrorCodeConstants.TASK_STATUS_INVALID.getCode(), exception.getCode());
    }

    @Test
    void approveMovesSubmittedTaskToCompleted() {
        when(taskMapper.selectById(10L)).thenReturn(new EcoTaskDO().setId(10L)
                .setStatus(EcoTaskStatusEnum.SUBMITTED.getStatus()));

        service.approveTask(10L, 7L);

        verify(taskMapper).updateById(org.mockito.ArgumentMatchers.<EcoTaskDO>argThat(task ->
                EcoTaskStatusEnum.COMPLETED.getStatus().equals(task.getStatus())
                        && Long.valueOf(7L).equals(task.getAcceptedBy())
                        && task.getAcceptedAt() != null));
    }

    @Test
    void returnRequiresReason() {
        ServiceException exception = assertThrows(ServiceException.class,
                () -> service.returnTask(10L, 7L, "  "));

        assertEquals(ErrorCodeConstants.TASK_RETURN_REASON_REQUIRED.getCode(), exception.getCode());
        verify(taskMapper, never()).updateById(any(EcoTaskDO.class));
    }

    @Test
    void returnMovesSubmittedTaskToReturnedWithReason() {
        when(taskMapper.selectById(10L)).thenReturn(new EcoTaskDO().setId(10L)
                .setStatus(EcoTaskStatusEnum.SUBMITTED.getStatus()));

        service.returnTask(10L, 7L, "请补充统计口径");

        verify(taskMapper).updateById(org.mockito.ArgumentMatchers.<EcoTaskDO>argThat(task ->
                EcoTaskStatusEnum.RETURNED.getStatus().equals(task.getStatus())
                        && "请补充统计口径".equals(task.getReturnReason())
                        && Long.valueOf(7L).equals(task.getAcceptedBy())
                        && task.getAcceptedAt() != null));
    }

    private void prepareValidDependencies() {
        prepareDependencies("month");
    }

    private void prepareDependencies(String frequency) {
        when(templateMapper.selectById(2L)).thenReturn(new EcoTemplateDO().setId(2L).setStatus(0)
                .setFrequency(frequency));
        when(deptApi.getDept(3L)).thenReturn(new DeptRespDTO().setId(3L).setStatus(0));
    }

    private static EcoTaskSaveReqVO validRequest() {
        return new EcoTaskSaveReqVO().setTemplateId(2L).setDeptId(3L).setFrequency("month")
                .setPeriodValue("2026-06").setDeadline(LocalDateTime.now().plusDays(1)).setDescription("请按期填报");
    }
}
