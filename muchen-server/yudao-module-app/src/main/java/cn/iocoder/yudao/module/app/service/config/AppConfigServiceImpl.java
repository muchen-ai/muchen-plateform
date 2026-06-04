package cn.iocoder.yudao.module.app.service.config;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.util.json.JsonUtils;
import cn.iocoder.yudao.module.app.controller.admin.config.vo.AdminAppConfigSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.config.vo.AppConfigRespVO;
import cn.iocoder.yudao.module.app.dal.dataobject.config.AppConfigDO;
import cn.iocoder.yudao.module.app.dal.mysql.config.AppConfigMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.Arrays;
import java.util.LinkedHashMap;

@Service
public class AppConfigServiceImpl implements AppConfigService {

    private static final Long DEFAULT_CONFIG_ID = 1L;
    private static final String DEFAULT_LOGO = "/static/logo.png";

    @Resource
    private AppConfigMapper appConfigMapper;

    @Override
    public AppConfigRespVO getConfig() {
        AppConfigDO config = appConfigMapper.selectById(DEFAULT_CONFIG_ID);
        if (config == null) {
            AppConfigRespVO defaultConfig = createDefaultConfig();
            appConfigMapper.insert(toDO(defaultConfig));
            return defaultConfig;
        }
        return toRespVO(config);
    }

    @Override
    public void updateConfig(AdminAppConfigSaveReqVO reqVO) {
        AppConfigDO config = appConfigMapper.selectById(DEFAULT_CONFIG_ID);
        boolean exists = config != null;
        if (config == null) {
            config = toDO(createDefaultConfig());
        }
        config.setName(reqVO.getName());
        config.setLogo(reqVO.getLogo());
        if (!exists) {
            config.setId(DEFAULT_CONFIG_ID);
            appConfigMapper.insert(config);
        } else {
            appConfigMapper.updateById(config);
        }
    }

    private static AppConfigRespVO createDefaultConfig() {
        AppConfigRespVO config = new AppConfigRespVO();
        config.setName("沐辰应用");
        config.setLogo(DEFAULT_LOGO);
        config.setVersion("1.0.0");
        config.setTenantId(1L);
        config.setCdnUrl("");

        AppConfigRespVO.Share share = new AppConfigRespVO.Share();
        share.setMethods(Arrays.asList("forward", "link"));
        share.setTitle("沐辰应用");
        share.setImage(DEFAULT_LOGO);
        share.setDesc("通用小程序开发平台");
        share.setLinkAddress("http://127.0.0.1:3000");
        config.setShare(share);

        LinkedHashMap<String, Object> theme = new LinkedHashMap<>();
        theme.put("primaryColor", "#1677ff");
        config.setTheme(theme);
        return config;
    }

    private static AppConfigRespVO toRespVO(AppConfigDO config) {
        AppConfigRespVO respVO = createDefaultConfig();
        respVO.setName(config.getName());
        respVO.setLogo(config.getLogo());
        respVO.setVersion(config.getVersion());
        respVO.setTenantId(config.getTenantId());
        respVO.setCdnUrl(config.getCdnUrl());
        if (StrUtil.isNotBlank(config.getShare())) {
            respVO.setShare(JsonUtils.parseObject(config.getShare(), AppConfigRespVO.Share.class));
        }
        if (StrUtil.isNotBlank(config.getTheme())) {
            respVO.setTheme(JsonUtils.parseObject(config.getTheme(),
                    new TypeReference<LinkedHashMap<String, Object>>() {}));
        }
        return respVO;
    }

    private static AppConfigDO toDO(AppConfigRespVO config) {
        AppConfigDO configDO = new AppConfigDO();
        configDO.setId(DEFAULT_CONFIG_ID);
        configDO.setName(config.getName());
        configDO.setLogo(config.getLogo());
        configDO.setVersion(config.getVersion());
        configDO.setTenantId(config.getTenantId());
        configDO.setCdnUrl(config.getCdnUrl());
        configDO.setShare(JsonUtils.toJsonString(config.getShare()));
        configDO.setTheme(JsonUtils.toJsonString(config.getTheme()));
        return configDO;
    }

}
