package cn.iocoder.yudao.module.eco.service.report;

import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakeReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakeRowReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakePreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.doAnswer;
import static org.mockito.Mockito.lenient;

@ExtendWith(MockitoExtension.class)
class EcoReportIntakeServiceImplTest {

    @Mock private EcoTaskMapper taskMapper;
    @Mock private EcoTaskFieldMapper taskFieldMapper;
    @Mock private EcoAccessService accessService;
    @Mock private EcoReportService reportService;
    @InjectMocks private EcoReportIntakeServiceImpl service;

    @Test
    void previewRejectsUnknownTaskFieldWithoutWriting() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Collections.emptyList());

        EcoReportIntakePreviewRespVO result = service.preview(7L, request(row(99L, "88")));

        assertFalse(result.getValid());
        assertEquals(1, result.getErrors().size());
        verify(reportService, never()).saveDraft(any(), any());
    }

    @Test
    void previewRejectsDuplicateRowsDeterministically() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Collections.singletonList(decimalField(2L)));

        EcoReportIntakePreviewRespVO result = service.preview(7L,
                request(row(2L, "8"), row(2L, "9")));

        assertFalse(result.getValid());
        assertTrue(result.getErrors().get(0).contains("重复"));
    }

    @Test
    void previewRejectsOutOfRangeValue() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Collections.singletonList(
                decimalField(2L).setMinValue(BigDecimal.ZERO).setMaxValue(new BigDecimal("100"))));
        doThrow(new ServiceException(ErrorCodeConstants.REPORT_VALUE_INVALID.getCode(), "invalid"))
                .when(reportService).validateValue(any(EcoTaskFieldDO.class), any());

        EcoReportIntakePreviewRespVO result = service.preview(7L, request(row(2L, "101")));

        assertFalse(result.getValid());
        assertTrue(result.getErrors().get(0).contains("格式"));
    }

    @Test
    void previewRejectsInvalidForecastValue() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Collections.singletonList(decimalField(2L)));
        doAnswer(invocation -> {
            String value = invocation.getArgument(1);
            if ("bad-forecast".equals(value)) {
                throw new ServiceException(ErrorCodeConstants.REPORT_VALUE_INVALID.getCode(), "invalid");
            }
            return null;
        }).when(reportService).validateValue(any(EcoTaskFieldDO.class), any());

        EcoReportIntakePreviewRespVO result = service.preview(7L,
                request(new EcoReportIntakeRowReqVO().setTaskFieldId(2L).setValue("88").setForecastValue("bad-forecast")));

        assertFalse(result.getValid());
        assertTrue(result.getErrors().get(0).contains("格式"));
    }

    @Test
    void previewRejectsRowsBeyondControlledLimit() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        EcoReportIntakeReqVO request = new EcoReportIntakeReqVO().setTaskId(1L)
                .setRows(Collections.nCopies(1001, row(2L, "88")));

        assertThrows(ServiceException.class, () -> service.preview(7L, request));
    }

    @Test
    void confirmWritesOnlyAfterValidPreview() {
        when(taskMapper.selectById(1L)).thenReturn(editableTask());
        when(taskFieldMapper.selectListByTaskId(1L)).thenReturn(Collections.singletonList(decimalField(2L)));

        service.confirm(7L, request(row(2L, "88.5")));

        verify(reportService).saveDraft(7L, new EcoReportSaveReqVO().setTaskId(1L).setTaskFieldId(2L)
                .setValue("88.5").setForecastValue(null).setNote(null));
    }

    @Test
    void confirmPropagatesTaskAccessFailure() {
        lenient().when(taskMapper.selectById(org.mockito.ArgumentMatchers.nullable(Long.class))).thenReturn(editableTask());
        lenient().doThrow(new ServiceException(ErrorCodeConstants.TASK_ACCESS_DENIED.getCode(), "denied"))
                .when(accessService).requireTaskWritable(org.mockito.ArgumentMatchers.eq(7L),
                        org.mockito.ArgumentMatchers.any(cn.iocoder.yudao.module.eco.service.access.EcoTaskScope.class));

        assertThrows(ServiceException.class, () -> service.confirm(7L, request(row(2L, "88"))));
        verify(accessService).requireTaskWritable(org.mockito.ArgumentMatchers.eq(7L),
                org.mockito.ArgumentMatchers.any(cn.iocoder.yudao.module.eco.service.access.EcoTaskScope.class));
        verify(reportService, never()).saveDraft(any(), any());
    }

    private static EcoReportIntakeReqVO request(EcoReportIntakeRowReqVO... rows) {
        return new EcoReportIntakeReqVO().setTaskId(1L).setRows(Arrays.asList(rows));
    }

    private static EcoReportIntakeRowReqVO row(Long fieldId, String value) {
        return new EcoReportIntakeRowReqVO().setTaskFieldId(fieldId).setValue(value);
    }

    private static EcoTaskDO editableTask() {
        return new EcoTaskDO().setId(1L).setDeptId(3L).setStatus(10);
    }

    private static EcoTaskFieldDO decimalField(Long id) {
        return new EcoTaskFieldDO().setId(id).setTaskId(1L).setIndicatorName("地区生产总值")
                .setIndicatorCode("GDP").setUnit("亿元").setDataType("DECIMAL");
    }
}
