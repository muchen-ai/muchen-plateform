package cn.iocoder.yudao.module.eco.service.template;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateFieldSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import cn.iocoder.yudao.module.system.api.dept.dto.DeptRespDTO;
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
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.doAnswer;

@ExtendWith(MockitoExtension.class)
class EcoTemplateServiceImplTest {

    @Mock
    private EcoTemplateMapper templateMapper;
    @Mock
    private EcoTemplateFieldMapper fieldMapper;
    @Mock
    private EcoIndicatorMapper indicatorMapper;
    @Mock
    private DeptApi deptApi;
    @InjectMocks
    private EcoTemplateServiceImpl service;

    @Test
    void createRejectsDuplicateTemplateIdentity() {
        EcoTemplateSaveReqVO request = validTemplate();
        when(deptApi.getDept(10L)).thenReturn(new DeptRespDTO().setId(10L).setStatus(0));
        when(templateMapper.selectByIdentity(10L, "月度经济指标", "month")).thenReturn(new EcoTemplateDO().setId(1L));

        ServiceException exception = assertThrows(ServiceException.class, () -> service.createTemplate(request));

        assertEquals(ErrorCodeConstants.TEMPLATE_NAME_DUPLICATE.getCode(), exception.getCode());
        verify(templateMapper, never()).insert(any(EcoTemplateDO.class));
    }

    @Test
    void createRejectsInactiveIssuingDepartment() {
        when(deptApi.getDept(10L)).thenReturn(new DeptRespDTO().setId(10L).setStatus(1));

        ServiceException exception = assertThrows(ServiceException.class, () -> service.createTemplate(validTemplate()));

        assertEquals(ErrorCodeConstants.TEMPLATE_DEPT_NOT_EXISTS.getCode(), exception.getCode());
    }

    @Test
    void saveFieldsRejectsUnknownIndicatorAndUnsupportedRule() {
        EcoTemplateFieldSaveReqVO request = new EcoTemplateFieldSaveReqVO()
                .setTemplateId(1L).setIndicatorId(2L).setAggregateRule("MEDIAN");
        when(templateMapper.selectById(1L)).thenReturn(new EcoTemplateDO().setId(1L));
        when(indicatorMapper.selectById(2L)).thenReturn(null);

        ServiceException exception = assertThrows(ServiceException.class, () -> service.saveField(request));

        assertEquals(ErrorCodeConstants.TEMPLATE_INDICATOR_NOT_EXISTS.getCode(), exception.getCode());
    }

    @Test
    void saveFieldsRejectsDuplicateIndicatorInTemplate() {
        EcoTemplateFieldSaveReqVO request = new EcoTemplateFieldSaveReqVO()
                .setTemplateId(1L).setIndicatorId(2L).setAggregateRule("SUM");
        when(templateMapper.selectById(1L)).thenReturn(new EcoTemplateDO().setId(1L));
        when(indicatorMapper.selectById(2L)).thenReturn(new EcoIndicatorDO().setId(2L).setStatus(0));
        when(fieldMapper.selectByTemplateAndIndicator(1L, 2L)).thenReturn(new EcoTemplateFieldDO().setId(3L));

        ServiceException exception = assertThrows(ServiceException.class, () -> service.saveField(request));

        assertEquals(ErrorCodeConstants.TEMPLATE_FIELD_DUPLICATE.getCode(), exception.getCode());
    }

    @Test
    void saveFieldsRejectsFixedValueWithoutFixedRule() {
        EcoTemplateFieldSaveReqVO request = new EcoTemplateFieldSaveReqVO()
                .setTemplateId(1L).setIndicatorId(2L).setAggregateRule("SUM")
                .setAggregateFixedValue(new BigDecimal("1"));
        when(templateMapper.selectById(1L)).thenReturn(new EcoTemplateDO().setId(1L));
        when(indicatorMapper.selectById(2L)).thenReturn(new EcoIndicatorDO().setId(2L).setStatus(0));
        ServiceException exception = assertThrows(ServiceException.class, () -> service.saveField(request));

        assertEquals(ErrorCodeConstants.TEMPLATE_FIXED_VALUE_INVALID.getCode(), exception.getCode());
    }

    @Test
    void copyTemplateCreatesTemplateAndCopiesFields() {
        EcoTemplateDO source = new EcoTemplateDO().setId(1L).setName("月度经济指标")
                .setFrequency("month").setIssuingDeptId(10L).setAggregateEnabled(true).setStatus(0);
        when(templateMapper.selectById(1L)).thenReturn(source);
        when(templateMapper.selectByIdentity(10L, "月度经济指标-副本", "month")).thenReturn(null);
        when(fieldMapper.selectListByTemplateId(1L)).thenReturn(Arrays.asList(
                new EcoTemplateFieldDO().setId(3L).setTemplateId(1L).setIndicatorId(2L)
                        .setAggregateRule("SUM").setSort(1).setRequired(true)));
        doAnswer(invocation -> {
            ((EcoTemplateDO) invocation.getArgument(0)).setId(99L);
            return 1;
        }).when(templateMapper).insert(any(EcoTemplateDO.class));

        Long copiedId = service.copyTemplate(1L);

        verify(templateMapper).insert(any(EcoTemplateDO.class));
        verify(fieldMapper).insert(any(EcoTemplateFieldDO.class));
        assertEquals(99L, copiedId);
    }

    private static EcoTemplateSaveReqVO validTemplate() {
        return new EcoTemplateSaveReqVO().setName("月度经济指标").setFrequency("month")
                .setIssuingDeptId(10L).setAggregateEnabled(true).setStatus(0);
    }
}
