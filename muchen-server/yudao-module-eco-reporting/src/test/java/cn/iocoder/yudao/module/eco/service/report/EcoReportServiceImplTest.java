package cn.iocoder.yudao.module.eco.service.report;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.dal.mysql.report.EcoReportDataMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoReportServiceImplTest {

    @Mock private EcoTaskMapper taskMapper;
    @Mock private EcoTaskFieldMapper taskFieldMapper;
    @Mock private EcoReportDataMapper reportDataMapper;
    @Mock private EcoAccessService accessService;
    @InjectMocks private EcoReportServiceImpl service;

    @Test
    void saveRejectsOutOfRangeNumber() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectById(2L)).thenReturn(new EcoTaskFieldDO().setId(2L).setTaskId(1L)
                .setDataType("DECIMAL").setMinValue(new BigDecimal("0")).setMaxValue(new BigDecimal("100")));
        EcoReportSaveReqVO request = new EcoReportSaveReqVO().setTaskId(1L).setTaskFieldId(2L).setValue("101");

        ServiceException exception = assertThrows(ServiceException.class, () -> service.saveDraft(7L, request));

        assertEquals(ErrorCodeConstants.REPORT_VALUE_INVALID.getCode(), exception.getCode());
        verify(reportDataMapper, never()).insert(any(EcoReportDataDO.class));
    }

    @Test
    void saveUpsertsDraftAndMovesTaskToDraft() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectById(2L)).thenReturn(new EcoTaskFieldDO().setId(2L).setTaskId(1L)
                .setDataType("DECIMAL").setMinValue(new BigDecimal("0")).setMaxValue(new BigDecimal("100")));
        when(reportDataMapper.selectByTaskAndField(1L, 2L)).thenReturn(null);
        EcoReportSaveReqVO request = new EcoReportSaveReqVO().setTaskId(1L).setTaskFieldId(2L).setValue("88.5");

        service.saveDraft(7L, request);

        verify(reportDataMapper).insert(any(EcoReportDataDO.class));
        verify(taskMapper).updateById(any(EcoTaskDO.class));
    }

    @Test
    void submitRejectsMissingRequiredField() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Arrays.asList(
                new EcoTaskFieldDO().setId(2L).setTaskId(1L).setRequired(true).setDataType("DECIMAL")));
        when(reportDataMapper.selectByTaskAndField(1L, 2L)).thenReturn(null);

        ServiceException exception = assertThrows(ServiceException.class, () -> service.submit(7L, 1L));

        assertEquals(ErrorCodeConstants.REPORT_REQUIRED_FIELD_MISSING.getCode(), exception.getCode());
    }

    @Test
    void submitMovesCompleteTaskToSubmitted() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Arrays.asList(
                new EcoTaskFieldDO().setId(2L).setTaskId(1L).setRequired(true).setDataType("DECIMAL")));
        when(reportDataMapper.selectByTaskAndField(1L, 2L)).thenReturn(new EcoReportDataDO().setValue("88"));

        service.submit(7L, 1L);

        verify(taskMapper).updateById(any(EcoTaskDO.class));
    }

    private static EcoTaskDO editableTask() {
        return new EcoTaskDO().setId(1L).setDeptId(3L).setStatus(10);
    }
}
