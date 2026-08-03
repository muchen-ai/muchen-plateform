package cn.iocoder.yudao.module.eco.service.indicator;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;

public interface EcoIndicatorService {

    Long createIndicator(EcoIndicatorSaveReqVO reqVO);

    void updateIndicator(EcoIndicatorSaveReqVO reqVO);

    void deleteIndicator(Long id);

    EcoIndicatorDO getIndicator(Long id);

    PageResult<EcoIndicatorDO> getIndicatorPage(EcoIndicatorPageReqVO reqVO);

    EcoIndicatorImportPreviewRespVO previewImport(EcoIndicatorImportPreviewReqVO reqVO);

    int confirmImport(EcoIndicatorImportPreviewReqVO reqVO);
}
