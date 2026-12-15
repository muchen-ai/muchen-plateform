package cn.iocoder.yudao.module.app.service.config;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.framework.test.core.ut.BaseMockitoUnitTest;
import cn.iocoder.yudao.module.app.controller.admin.config.vo.AdminAppConfigSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.config.vo.AppConfigRespVO;
import cn.iocoder.yudao.module.app.dal.dataobject.config.AppConfigDO;
import cn.iocoder.yudao.module.app.dal.mysql.config.AppConfigMapper;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.springframework.mock.env.MockEnvironment;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class AppConfigServiceTest extends BaseMockitoUnitTest {

    @InjectMocks
    private AppConfigServiceImpl service;
    @Mock
    private AppConfigMapper mapper;
    @Spy
    private MockEnvironment environment = new MockEnvironment();

    @Test
    void readingDefaultsDoesNotCreateRows() {
        AppConfigRespVO config = service.getConfig();
        assertNotNull(config.getName());
        assertNotNull(config.getAgreements());
        verify(mapper).selectById(1L);
        verifyNoMoreInteractions(mapper);
    }

    @Test
    void brandAndAgreementsSurviveLegacyNameOnlyUpdate() {
        AdminAppConfigSaveReqVO brand = new AdminAppConfigSaveReqVO();
        brand.setName(" 品牌名 ");
        brand.setLogo("/static/brand.png");
        brand.setTheme(Collections.singletonMap("primaryColor", "#6A204C"));
        brand.setCdnUrl("https://cdn.example.com");
        AppConfigRespVO.Share share = new AppConfigRespVO.Share();
        share.setTitle("分享标题");
        share.setLinkAddress("https://example.com");
        brand.setShare(share);
        AppConfigRespVO.Agreements agreements = new AppConfigRespVO.Agreements();
        agreements.setPrivacyPolicy("隐私政策");
        brand.setAgreements(agreements);
        service.updateConfig(brand);
        ArgumentCaptor<AppConfigDO> stored = ArgumentCaptor.forClass(AppConfigDO.class);
        verify(mapper).insert(stored.capture());
        assertEquals("品牌名", stored.getValue().getName());
        when(mapper.selectById(1L)).thenReturn(stored.getValue());

        AdminAppConfigSaveReqVO legacy = new AdminAppConfigSaveReqVO();
        legacy.setName("新名称");
        service.updateConfig(legacy);
        verify(mapper).updateById(stored.getValue());
        AppConfigRespVO response = service.getConfig();
        assertEquals("新名称", response.getName());
        assertEquals(brand.getLogo(), response.getLogo());
        assertEquals(brand.getCdnUrl(), response.getCdnUrl());
        assertEquals(brand.getTheme(), response.getTheme());
        assertEquals(share, response.getShare());
        assertEquals(agreements, response.getAgreements());
    }

    @Test
    void invalidProductionConfigurationIsNeverStored() {
        environment.setActiveProfiles("prod");
        AdminAppConfigSaveReqVO req = new AdminAppConfigSaveReqVO();
        req.setName("品牌");
        for (String url : new String[]{"http://example.com", "https://localhost", "//example.com", "invalid"}) {
            req.setCdnUrl(url);
            assertThrows(ServiceException.class, () -> service.updateConfig(req));
        }
        req.setCdnUrl(null);
        req.setTheme(Collections.singletonMap("primaryColor", "#abc"));
        assertThrows(ServiceException.class, () -> service.updateConfig(req));
        verify(mapper, never()).insert(any(AppConfigDO.class));
    }
}
