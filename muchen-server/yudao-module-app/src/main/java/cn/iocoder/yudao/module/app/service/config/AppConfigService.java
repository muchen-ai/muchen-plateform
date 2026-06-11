package cn.iocoder.yudao.module.app.service.config;

import cn.iocoder.yudao.module.app.controller.admin.config.vo.AdminAppConfigSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.config.vo.AppConfigRespVO;

public interface AppConfigService {

    AppConfigRespVO getConfig();

    void updateConfig(AdminAppConfigSaveReqVO reqVO);

}
