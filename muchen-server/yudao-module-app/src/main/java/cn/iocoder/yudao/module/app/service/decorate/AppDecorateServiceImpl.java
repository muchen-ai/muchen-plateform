package cn.iocoder.yudao.module.app.service.decorate;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.util.json.JsonUtils;
import cn.iocoder.yudao.module.app.controller.admin.decorate.vo.AdminAppDecorateTemplateSaveReqVO;
import cn.iocoder.yudao.module.app.controller.app.decorate.vo.AppDecorateTemplateRespVO;
import cn.iocoder.yudao.module.app.dal.dataobject.decorate.AppDecorateTemplateDO;
import cn.iocoder.yudao.module.app.dal.mysql.decorate.AppDecorateTemplateMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.stereotype.Service;

import javax.annotation.Resource;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class AppDecorateServiceImpl implements AppDecorateService {

    private static final Long DEFAULT_TEMPLATE_ID = 1L;

    @Resource
    private AppDecorateTemplateMapper templateMapper;

    @Override
    public AppDecorateTemplateRespVO getTemplate(Long id) {
        AppDecorateTemplateDO template = id != null ? templateMapper.selectById(id) : templateMapper.selectUsed();
        if (template == null) {
            AppDecorateTemplateRespVO defaultTemplate = createDefaultTemplate();
            templateMapper.insert(toDO(defaultTemplate));
            return defaultTemplate;
        }
        return toRespVO(template);
    }

    @Override
    public void updateTemplate(AdminAppDecorateTemplateSaveReqVO reqVO) {
        AppDecorateTemplateDO template = templateMapper.selectById(DEFAULT_TEMPLATE_ID);
        boolean exists = template != null;
        if (template == null) {
            template = toDO(createDefaultTemplate());
        }
        template.setName(reqVO.getName());
        if (reqVO.getProperty() != null) {
            template.setProperty(JsonUtils.toJsonString(reqVO.getProperty()));
        }
        if (reqVO.getHome() != null) {
            template.setHome(JsonUtils.toJsonString(reqVO.getHome()));
        }
        if (reqVO.getUser() != null) {
            template.setUserPage(JsonUtils.toJsonString(reqVO.getUser()));
        }
        if (!exists) {
            template.setId(DEFAULT_TEMPLATE_ID);
            templateMapper.insert(template);
        } else {
            templateMapper.updateById(template);
        }
    }

    private static AppDecorateTemplateRespVO createDefaultTemplate() {
        AppDecorateTemplateRespVO template = new AppDecorateTemplateRespVO();
        template.setId(1L);
        template.setName("默认首页");
        template.setUsed(true);
        template.setProperty(createProperty());
        // 空首页使用客户端内置样板，显式配置的装修组件原样返回。
        template.setHome(new LinkedHashMap<>());
        template.setUser(createUser());
        return template;
    }

    private static LinkedHashMap<String, Object> createProperty() {
        LinkedHashMap<String, Object> property = new LinkedHashMap<>();
        LinkedHashMap<String, Object> tabBar = new LinkedHashMap<>();
        tabBar.put("theme", "light");
        tabBar.put("style", new LinkedHashMap<String, Object>());
        List<Object> items = new ArrayList<>();
        items.add(createTabBarItem("首页", "/pages/index/index", "home"));
        items.add(createTabBarItem("我的", "/pages/index/user", "user"));
        tabBar.put("items", items);
        property.put("tabBar", tabBar);
        return property;
    }

    private static LinkedHashMap<String, Object> createTabBarItem(String text, String url, String icon) {
        LinkedHashMap<String, Object> item = new LinkedHashMap<>();
        item.put("text", text);
        item.put("url", url);
        item.put("icon", icon);
        return item;
    }

    private static LinkedHashMap<String, Object> createUser() {
        LinkedHashMap<String, Object> user = new LinkedHashMap<>();
        user.put("page", new LinkedHashMap<String, Object>());
        user.put("navigationBar", new LinkedHashMap<String, Object>());
        user.put("components", new ArrayList<Object>());
        return user;
    }

    private static AppDecorateTemplateRespVO toRespVO(AppDecorateTemplateDO template) {
        AppDecorateTemplateRespVO defaultTemplate = createDefaultTemplate();
        AppDecorateTemplateRespVO respVO = new AppDecorateTemplateRespVO();
        respVO.setId(template.getId());
        respVO.setName(template.getName());
        respVO.setUsed(template.getUsed());
        respVO.setProperty(jsonToMap(template.getProperty(), defaultTemplate.getProperty()));
        respVO.setHome(jsonToMap(template.getHome(), defaultTemplate.getHome()));
        respVO.setUser(jsonToMap(template.getUserPage(), defaultTemplate.getUser()));
        return respVO;
    }

    private static AppDecorateTemplateDO toDO(AppDecorateTemplateRespVO template) {
        AppDecorateTemplateDO templateDO = new AppDecorateTemplateDO();
        templateDO.setId(template.getId());
        templateDO.setName(template.getName());
        templateDO.setUsed(template.getUsed());
        templateDO.setProperty(JsonUtils.toJsonString(template.getProperty()));
        templateDO.setHome(JsonUtils.toJsonString(template.getHome()));
        templateDO.setUserPage(JsonUtils.toJsonString(template.getUser()));
        return templateDO;
    }

    private static Map<String, Object> jsonToMap(String json, Map<String, Object> defaultValue) {
        if (StrUtil.isBlank(json)) {
            return defaultValue;
        }
        LinkedHashMap<String, Object> value = JsonUtils.parseObject(json,
                new TypeReference<LinkedHashMap<String, Object>>() {});
        return value == null || value.isEmpty() ? defaultValue : value;
    }

}
