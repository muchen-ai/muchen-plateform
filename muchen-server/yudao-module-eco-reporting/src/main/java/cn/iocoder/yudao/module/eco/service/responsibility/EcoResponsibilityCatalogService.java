package cn.iocoder.yudao.module.eco.service.responsibility;

import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportRowReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityPageReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityDO;
import cn.iocoder.yudao.framework.common.pojo.PageResult;

import java.util.List;
import java.util.Map;

public interface EcoResponsibilityCatalogService {

    EcoResponsibilityImportPreviewRespVO previewImport(List<EcoResponsibilityImportRowReqVO> rows);

    int confirmImport(List<EcoResponsibilityImportRowReqVO> rows, Map<String, Long> deptMappings);

    PageResult<EcoResponsibilityDO> getResponsibilityPage(EcoResponsibilityPageReqVO reqVO);
}
