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
        template.setHome(createHome());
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

    private static LinkedHashMap<String, Object> createHome() {
        LinkedHashMap<String, Object> home = new LinkedHashMap<>();
        LinkedHashMap<String, Object> page = new LinkedHashMap<>();
        page.put("backgroundColor", "#f6f7f9");
        home.put("page", page);
        home.put("navigationBar", new LinkedHashMap<String, Object>());
        List<Object> components = new ArrayList<>();
        components.add(createTitleBlock("沐辰应用", "通用小程序开发底座"));
        components.add(createMenuGrid());
        home.put("components", components);
        return home;
    }

    private static LinkedHashMap<String, Object> createUser() {
        LinkedHashMap<String, Object> user = new LinkedHashMap<>();
        user.put("page", new LinkedHashMap<String, Object>());
        user.put("navigationBar", new LinkedHashMap<String, Object>());
        user.put("components", new ArrayList<Object>());
        return user;
    }

    private static LinkedHashMap<String, Object> createTitleBlock(String title, String subtitle) {
        LinkedHashMap<String, Object> component = new LinkedHashMap<>();
        component.put("id", "TitleBar");
        LinkedHashMap<String, Object> property = new LinkedHashMap<>();
        property.put("title", title);
        property.put("description", subtitle);
        property.put("textAlign", "left");
        property.put("titleColor", "#111827");
        property.put("titleSize", 20);
        property.put("titleWeight", 600);
        property.put("descriptionColor", "#6b7280");
        property.put("descriptionSize", 13);
        property.put("descriptionWeight", 400);
        property.put("height", 64);
        property.put("marginLeft", 16);
        property.put("bgImgUrl", "");
        LinkedHashMap<String, Object> more = new LinkedHashMap<>();
        more.put("show", false);
        property.put("more", more);
        property.put("style", createBackgroundStyle());
        component.put("property", property);
        return component;
    }

    private static LinkedHashMap<String, Object> createMenuGrid() {
        LinkedHashMap<String, Object> component = new LinkedHashMap<>();
        component.put("id", "MenuGrid");
        LinkedHashMap<String, Object> property = new LinkedHashMap<>();
        property.put("column", 2);
        property.put("row", 1);
        property.put("border", false);
        property.put("space", 0);
        List<Object> list = new ArrayList<>();
        list.add(createMenuItem("服务入口", "WebView 示例", "/pages/public/webview?title=服务入口"));
        list.add(createMenuItem("配置示例", "自定义页面", "/pages/index/page"));
        property.put("list", list);
        property.put("style", createBackgroundStyle());
        component.put("property", property);
        return component;
    }

    private static LinkedHashMap<String, Object> createMenuItem(String title, String subtitle, String url) {
        LinkedHashMap<String, Object> item = new LinkedHashMap<>();
        item.put("title", title);
        item.put("subtitle", subtitle);
        item.put("url", url);
        item.put("iconUrl", "");
        item.put("titleColor", "#1f2937");
        item.put("subtitleColor", "#6b7280");
        LinkedHashMap<String, Object> badge = new LinkedHashMap<>();
        badge.put("show", false);
        badge.put("text", "");
        badge.put("bgColor", "#ff4d4f");
        badge.put("textColor", "#ffffff");
        item.put("badge", badge);
        return item;
    }

    private static LinkedHashMap<String, Object> createBackgroundStyle() {
        LinkedHashMap<String, Object> style = new LinkedHashMap<>();
        style.put("bgType", "color");
        style.put("bgColor", "#ffffff");
        return style;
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
