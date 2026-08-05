package cn.iocoder.yudao.module.eco.service.responsibility;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportRowReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoTopicDO;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoResponsibilityMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoTopicMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoResponsibilityCatalogServiceImplTest {

    @Mock
    private EcoTopicMapper topicMapper;
    @Mock
    private EcoResponsibilityMapper responsibilityMapper;
    @Mock
    private DeptApi deptApi;
    @InjectMocks
    private EcoResponsibilityCatalogServiceImpl service;

    @Test
    void previewRejectsDuplicateResponsibilityRows() {
        EcoResponsibilityImportRowReqVO row = validRow();

        EcoResponsibilityImportPreviewRespVO preview = service.previewImport(Arrays.asList(row, row));

        assertEquals(2, preview.getTotal());
        assertEquals(1, preview.getValidCount());
        assertEquals(1, preview.getErrorCount());
        assertEquals("导入批次内责任项重复", preview.getErrors().get(0).getMessage());
    }

    @Test
    void confirmRequiresEveryDepartmentToBeMapped() {
        ServiceException exception = assertThrows(ServiceException.class,
                () -> service.confirmImport(Collections.singletonList(validRow()), Collections.<String, Long>emptyMap()));

        assertEquals(ErrorCodeConstants.RESPONSIBILITY_DEPT_MAPPING_REQUIRED.getCode(), exception.getCode());
        verify(topicMapper, never()).insert(any(EcoTopicDO.class));
    }

    @Test
    void confirmCreatesTopicAndResponsibilityWithNormalizedValues() {
        when(topicMapper.selectByCode(any(String.class))).thenReturn(null);
        when(responsibilityMapper.selectByUniqueKey(any(Long.class), any(Long.class), any(String.class), any(String.class)))
                .thenReturn(null);
        when(topicMapper.insert(any(EcoTopicDO.class))).thenAnswer(invocation -> {
            ((EcoTopicDO) invocation.getArgument(0)).setId(11L);
            return 1;
        });
        Map<String, Long> mapping = new HashMap<>();
        mapping.put("市统计局", 20L);

        int created = service.confirmImport(Collections.singletonList(validRow().setTopicName("  宏观经济  ")
                .setDeptName(" 市统计局 ").setPrimaryIndicatorName("地区生产总值")), mapping);

        assertEquals(1, created);
        ArgumentCaptor<EcoResponsibilityDO> captor = ArgumentCaptor.forClass(EcoResponsibilityDO.class);
        verify(responsibilityMapper).insert(captor.capture());
        EcoResponsibilityDO saved = captor.getValue();
        assertEquals(11L, saved.getTopicId());
        assertEquals(20L, saved.getDeptId());
        assertEquals("市统计局", saved.getSourceDeptName());
        assertEquals("地区生产总值", saved.getPrimaryIndicatorName());
        assertEquals("MANUAL", saved.getSourceType());
    }

    @Test
    void previewRejectsUnsupportedSourceType() {
        EcoResponsibilityImportPreviewRespVO preview = service.previewImport(
                Collections.singletonList(validRow().setSourceType("SQL")));

        assertEquals(0, preview.getValidCount());
        assertEquals(1, preview.getErrorCount());
        assertEquals("数据来源类型只支持 MANUAL、API、FILE", preview.getErrors().get(0).getMessage());
    }

    private static EcoResponsibilityImportRowReqVO validRow() {
        return new EcoResponsibilityImportRowReqVO()
                .setTopicName("宏观经济")
                .setDeptName("市统计局")
                .setPrimaryIndicatorName("地区生产总值")
                .setSecondaryIndicatorName("本期值")
                .setSourceType("MANUAL")
                .setUpdateRule("月报")
                .setProvisionMode("填报");
    }
}
