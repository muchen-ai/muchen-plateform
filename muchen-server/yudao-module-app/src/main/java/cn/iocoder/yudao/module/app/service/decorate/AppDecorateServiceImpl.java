package cn.iocoder.yudao.module.app.service.decorate;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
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

    @Resource
    private AppDecorateTemplateMapper templateMapper;

    @Override
    public AppDecorateTemplateRespVO getTemplate(Long id) {
        return toRespVO(current(id));
    }

    private AppDecorateTemplateDO current(Long id) {
        AppDecorateTemplateDO row = templateMapper.selectUsed();
        if (row == null || (id != null && !id.equals(row.getId()))) {
            throw new ServiceException(404, "启用中的装修模板不存在");
        }
        return row;
    }

    @Override
    public void updateTemplate(AdminAppDecorateTemplateSaveReqVO reqVO) {
        AppDecorateTemplateDO row = current(reqVO.getId());
        TemplateValidator.validate(reqVO.getProperty(), reqVO.getHome());
        AppDecorateTemplateRespVO next = toRespVO(row);
        next.setName(reqVO.getName());
        next.setProperty(reqVO.getProperty());
        next.setHome(reqVO.getHome());
        // 编辑器不支持修改「我的」页面，保存时沿用原有布局，避免覆盖客户定制内容。
        save(row, reqVO.getVersion(), next);
    }

    @Override
    public void restoreTemplate(Long id, Integer version) {
        AppDecorateTemplateDO row = current(id);
        if (StrUtil.isBlank(row.getPreviousSnapshot())) {
            throw new ServiceException(400, "尚无可恢复的版本");
        }
        AppDecorateTemplateRespVO previous = JsonUtils.parseObject(row.getPreviousSnapshot(),
                AppDecorateTemplateRespVO.class);
        TemplateValidator.validate(previous.getProperty(), previous.getHome());
        save(row, version, previous);
    }

    private void save(AppDecorateTemplateDO row, Integer version, AppDecorateTemplateRespVO next) {
        // 发布和恢复都要校验编辑时的版本，防止覆盖其他管理员刚保存的修改。
        AppDecorateTemplateDO update = toDO(next);
        update.setVersion(version + 1);
        update.setPreviousSnapshot(JsonUtils.toJsonString(toRespVO(row)));
        int changed = templateMapper.update(update, Wrappers.<AppDecorateTemplateDO>lambdaUpdate()
                .eq(AppDecorateTemplateDO::getId, row.getId())
                .eq(AppDecorateTemplateDO::getUsed, true)
                .eq(AppDecorateTemplateDO::getVersion, version));
        if (changed == 0) {
            throw new ServiceException(409, "模板已更新，请重新加载后再操作");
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
        respVO.setVersion(template.getVersion());
        respVO.setCanRestore(StrUtil.isNotBlank(template.getPreviousSnapshot()));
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
