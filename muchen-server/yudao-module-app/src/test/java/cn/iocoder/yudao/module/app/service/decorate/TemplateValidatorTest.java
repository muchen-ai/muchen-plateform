package cn.iocoder.yudao.module.app.service.decorate;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.framework.common.util.json.JsonUtils;
import com.fasterxml.jackson.core.type.TypeReference;
import org.junit.jupiter.api.Test;

import java.util.Collections;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

class TemplateValidatorTest {

    private static final Map<String, Object> EMPTY = Collections.emptyMap();

    @Test
    void acceptsEmptyHomeAndSupportedMenuRoutes() {
        TemplateValidator.validate(EMPTY, EMPTY);
        TemplateValidator.validate(json("{\"tabBar\":{\"items\":["
                        + "{\"text\":\"首页\",\"url\":\"/pages/index/index\"},"
                        + "{\"text\":\"我的\",\"url\":\"/pages/index/user\"}]}}"),
                home("MenuGrid", "{\"list\":[{\"url\":\"/pages/feedback/detail?id=7\"},"
                        + "{\"url\":\"https://example.com/help\"}]}"));
    }

    @Test
    void rejectsDuplicateAndMissingTabs() {
        Map<String, Object> duplicate = json("{\"tabBar\":{\"items\":["
                + "{\"text\":\"首页\",\"url\":\"/pages/index/index\"},"
                + "{\"text\":\"我的\",\"url\":\"/pages/index/index\"}]}}");
        assertThrows(ServiceException.class, () -> TemplateValidator.validate(duplicate, EMPTY));
        assertThrows(ServiceException.class, () ->
                TemplateValidator.validate(json("{\"tabBar\":{\"items\":[]}}"), EMPTY));
    }

    @Test
    void rejectsUnknownBlocksAndInvalidProperties() {
        reject(home("Unknown", "{}"), ".id");
        reject(home("TitleBar", "[]"), ".property");
        reject(home("MenuSwiper", "{\"row\":0,\"column\":2}"), ".row");
        reject(home("Carousel", "{\"items\":[]}"), ".items");
        reject(home("MenuList", "{\"list\":[{}]}"), ".url");
    }

    @Test
    void rejectsNestedLinksOutsideAllowedRoutes() {
        for (String url : new String[]{"/pages/unknown", "//example.com", "http://example.com", "invalid"}) {
            reject(home("MenuGrid", "{\"list\":[{\"url\":\"" + url + "\"}]}"), ".url");
        }
    }

    private void reject(Map<String, Object> home, String field) {
        ServiceException error = assertThrows(ServiceException.class, () -> TemplateValidator.validate(EMPTY, home));
        assertEquals(400, error.getCode());
        assertTrue(error.getMessage().contains(field), error.getMessage());
    }

    private Map<String, Object> home(String id, String property) {
        return json("{\"components\":[{\"id\":\"" + id + "\",\"property\":" + property + "}]}");
    }

    private Map<String, Object> json(String value) {
        return JsonUtils.parseObject(value, new TypeReference<Map<String, Object>>() {});
    }
}
