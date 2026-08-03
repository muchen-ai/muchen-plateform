package cn.iocoder.yudao.module.eco.service.template;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateFieldSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplatePageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;

import java.util.List;

/** 报表模板业务。 */
public interface EcoTemplateService {

    Long createTemplate(EcoTemplateSaveReqVO reqVO);

    void updateTemplate(EcoTemplateSaveReqVO reqVO);

    void deleteTemplate(Long id);

    Long copyTemplate(Long id);

    EcoTemplateDO getTemplate(Long id);

    PageResult<EcoTemplateDO> getTemplatePage(EcoTemplatePageReqVO reqVO);

    List<EcoTemplateFieldDO> getFields(Long templateId);

    Long saveField(EcoTemplateFieldSaveReqVO reqVO);

    void deleteField(Long id);
}
