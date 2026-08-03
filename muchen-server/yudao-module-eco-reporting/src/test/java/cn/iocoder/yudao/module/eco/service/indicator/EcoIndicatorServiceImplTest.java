package cn.iocoder.yudao.module.eco.service.indicator;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Collections;
import java.util.concurrent.atomic.AtomicInteger;

import static cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class EcoIndicatorServiceImplTest {

    @Mock
    private EcoIndicatorMapper indicatorMapper;
    @Mock
    private DeptApi deptApi;
    @InjectMocks
    private EcoIndicatorServiceImpl indicatorService;

    @Test
    void createRejectsInvalidCodeBeforeWriting() {
        EcoIndicatorSaveReqVO request = request(null, "地区生产总值", "GDP/2026");

        ServiceException exception = assertThrows(ServiceException.class,
                () -> indicatorService.createIndicator(request));

        assertEquals(INDICATOR_CODE_INVALID.getCode(), exception.getCode());
        verifyNoInteractions(indicatorMapper, deptApi);
    }

    @Test
    void createRejectsRangeInversionBeforeWriting() {
        EcoIndicatorSaveReqVO request = request(null, "地区生产总值", "GDP");
        request.setMinValue(new BigDecimal("10"));
        request.setMaxValue(new BigDecimal("1"));

        ServiceException exception = assertThrows(ServiceException.class,
                () -> indicatorService.createIndicator(request));

        assertEquals(INDICATOR_VALUE_RANGE_INVALID.getCode(), exception.getCode());
        verifyNoInteractions(indicatorMapper, deptApi);
    }

    @Test
    void createRequiresExistingParentAndDepartment() {
        EcoIndicatorSaveReqVO request = request(null, "地区生产总值", "GDP");
        request.setParentId(99L);
        request.setDeptId(100L);
        when(indicatorMapper.selectById(99L)).thenReturn(null);

        ServiceException exception = assertThrows(ServiceException.class,
                () -> indicatorService.createIndicator(request));

        assertEquals(INDICATOR_PARENT_NOT_EXISTS.getCode(), exception.getCode());
        verify(indicatorMapper, never()).insert(any(EcoIndicatorDO.class));
        verifyNoInteractions(deptApi);
    }

    @Test
    void textIndicatorCannotHaveNumericThreshold() {
        EcoIndicatorSaveReqVO request = request(null, "统计说明", "NOTE").setDataType("TEXT");
        request.setMinValue(BigDecimal.ZERO);

        ServiceException exception = assertThrows(ServiceException.class,
                () -> indicatorService.createIndicator(request));

        assertEquals(INDICATOR_THRESHOLD_NOT_SUPPORTED.getCode(), exception.getCode());
        verifyNoInteractions(indicatorMapper, deptApi);
    }

    @Test
    void updateRejectsSelfParent() {
        EcoIndicatorSaveReqVO request = request(7L, "地区生产总值", "GDP").setParentId(7L);
        when(indicatorMapper.selectById(7L)).thenReturn(new EcoIndicatorDO().setId(7L));

        ServiceException exception = assertThrows(ServiceException.class,
                () -> indicatorService.updateIndicator(request));

        assertEquals(INDICATOR_PARENT_CYCLE.getCode(), exception.getCode());
        verify(indicatorMapper, never()).updateById(any(EcoIndicatorDO.class));
    }

    @Test
    void importPreviewReportsDuplicateRowsAndInvalidRows() {
        EcoIndicatorImportPreviewReqVO request = new EcoIndicatorImportPreviewReqVO()
                .setRows(java.util.Arrays.asList(
                        request(null, "地区生产总值", "GDP"),
                        request(null, "地区生产总值重复", "GDP"),
                        request(null, "非法编码", "GDP/invalid")));
        EcoIndicatorImportPreviewRespVO preview = indicatorService.previewImport(request);

        assertEquals(3, preview.getTotal());
        assertEquals(1, preview.getValidCount());
        assertEquals(2, preview.getErrorCount());
        assertTrue(preview.getErrors().stream().anyMatch(error -> error.getRowNumber() == 2));
        assertTrue(preview.getErrors().stream().anyMatch(error -> error.getRowNumber() == 3));
    }

    @Test
    void deleteRejectsIndicatorWithChildren() {
        when(indicatorMapper.selectById(1L)).thenReturn(new EcoIndicatorDO().setId(1L));
        when(indicatorMapper.selectCountByParentId(1L)).thenReturn(1L);

        ServiceException exception = assertThrows(ServiceException.class,
                () -> indicatorService.deleteIndicator(1L));

        assertEquals(INDICATOR_HAS_CHILDREN.getCode(), exception.getCode());
        verify(indicatorMapper, never()).deleteById(1L);
    }

    @Test
    void confirmImportIsIdempotentForExistingCode() {
        EcoIndicatorImportPreviewReqVO request = new EcoIndicatorImportPreviewReqVO()
                .setRows(Collections.singletonList(request(null, "地区生产总值", "GDP")));
        EcoIndicatorDO existing = new EcoIndicatorDO().setId(1L).setCode("GDP");
        when(indicatorMapper.selectByCode("GDP")).thenReturn(null, null, existing);
        AtomicInteger insertCount = new AtomicInteger();
        doAnswer(invocation -> {
            insertCount.incrementAndGet();
            return 1;
        }).when(indicatorMapper).insert(any(EcoIndicatorDO.class));

        assertEquals(1, indicatorService.confirmImport(request));
        assertEquals(0, indicatorService.confirmImport(request));
        assertEquals(1, insertCount.get());
    }

    private static EcoIndicatorSaveReqVO request(Long id, String name, String code) {
        return new EcoIndicatorSaveReqVO()
                .setId(id)
                .setName(name)
                .setCode(code)
                .setDataType("DECIMAL")
                .setUnit("亿元")
                .setSort(1)
                .setStatus(0);
    }
}
