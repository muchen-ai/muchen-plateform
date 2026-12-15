package cn.iocoder.yudao.module.app.service.decorate;

import cn.iocoder.yudao.module.app.controller.admin.decorate.vo.AdminAppDecorateTemplateSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.decorate.vo.AppDecorateTemplateRespVO;

public interface AppDecorateService {

    AppDecorateTemplateRespVO getTemplate(Long id);

    void updateTemplate(AdminAppDecorateTemplateSaveReqVO reqVO);

    void restoreTemplate(Long id, Integer version);

}
