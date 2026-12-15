package cn.iocoder.yudao.module.app.service.config;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.util.json.JsonUtils;
import cn.iocoder.yudao.module.app.controller.admin.config.vo.AdminAppConfigSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.config.vo.AppConfigRespVO;
import cn.iocoder.yudao.module.app.dal.dataobject.config.AppConfigDO;
import cn.iocoder.yudao.module.app.dal.mysql.config.AppConfigMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.stereotype.Service;

import java.net.URI;

import javax.annotation.Resource;
import java.util.Arrays;
import java.util.LinkedHashMap;

@Service
public class AppConfigServiceImpl implements AppConfigService {

    private static final Long DEFAULT_CONFIG_ID = 1L;
    private static final String DEFAULT_LOGO = "/static/logo.png";

    @Resource
    private AppConfigMapper appConfigMapper;

    @Resource
    private Environment environment;

    @Override
    public AppConfigRespVO getConfig() {
        AppConfigDO config = appConfigMapper.selectById(DEFAULT_CONFIG_ID);
        return config == null ? createDefaultConfig() : toRespVO(config);
    }

    @Override
    public void updateConfig(AdminAppConfigSaveReqVO reqVO) {
        AppConfigDO config = appConfigMapper.selectById(DEFAULT_CONFIG_ID);
        boolean exists = config != null;
        if (!exists) {
            config = toDO(createDefaultConfig());
        }
        config.setName(reqVO.getName().trim());
        if (reqVO.getLogo() != null) {
            checkUrl(reqVO.getLogo(), true, "Logo");
            config.setLogo(StrUtil.blankToDefault(reqVO.getLogo(), DEFAULT_LOGO));
        }
        if (reqVO.getCdnUrl() != null) {
            checkUrl(reqVO.getCdnUrl(), false, "CDN 地址");
            config.setCdnUrl(reqVO.getCdnUrl());
        }
        if (reqVO.getTheme() != null) {
            Object color = reqVO.getTheme().get("primaryColor");
            if (!(color instanceof String) || !color.toString().matches("#[0-9A-Fa-f]{6}")) {
                throw new ServiceException(400, "theme.primaryColor 需要六位十六进制颜色");
            }
            config.setTheme(JsonUtils.toJsonString(reqVO.getTheme()));
        }
        if (reqVO.getShare() != null) {
            checkUrl(reqVO.getShare().getLinkAddress(), false, "分享地址");
            checkUrl(reqVO.getShare().getImage(), true, "分享图片");
            config.setShare(JsonUtils.toJsonString(reqVO.getShare()));
        }
        if (reqVO.getAgreements() != null) {
            config.setAgreements(JsonUtils.toJsonString(reqVO.getAgreements()));
        }
        if (exists) {
            appConfigMapper.updateById(config);
        } else {
            appConfigMapper.insert(config);
        }
    }

    private void checkUrl(String value, boolean allowPath, String label) {
        if (StrUtil.isBlank(value) || (allowPath && value.startsWith("/") && !value.startsWith("//")
                && !value.contains("\\"))) {
            return;
        }
        try {
            URI uri = URI.create(value);
            boolean prod = environment.acceptsProfiles(Profiles.of("prod"));
            String host = uri.getHost();
            if (host != null && uri.getUserInfo() == null && ("https".equals(uri.getScheme())
                    || (!prod && "http".equals(uri.getScheme())))
                    && !(prod && host.matches("(?i)localhost[.]?|127[.].*|0[.]0[.]0[.]0|\\[::1\\]"))) {
                return;
            }
        } catch (IllegalArgumentException ignored) {
            // Return a field-specific business error for a malformed URI.
        }
        throw new ServiceException(400, label + "无效，请使用公开 HTTPS 地址");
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
        share.setTitle("");
        share.setImage("");
        share.setDesc("");
        share.setLinkAddress("");
        config.setShare(share);
        config.setAgreements(new AppConfigRespVO.Agreements());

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
        if (StrUtil.isNotBlank(config.getAgreements())) {
            respVO.setAgreements(JsonUtils.parseObject(config.getAgreements(), AppConfigRespVO.Agreements.class));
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
