package cn.iocoder.yudao.module.app.service.decorate;

import cn.iocoder.yudao.framework.common.exception.ServiceException;

import java.net.URI;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

final class TemplateValidator {

    private static final List<String> BLOCKS = Arrays.asList("SearchBar", "NoticeBar", "MenuSwiper", "MenuList",
            "MenuGrid", "Popover", "FloatingActionButton", "ImageBar", "Carousel", "TitleBar", "MagicCube",
            "VideoPlayer", "Divider", "HotZone", "PromotionArticle");
    private static final List<String> TABS = Arrays.asList("/pages/index/index", "/pages/index/user");
    private static final List<String> PAGES = Arrays.asList("/pages/index/page", "/pages/index/login",
            "/pages/user/info", "/pages/public/webview", "/pages/public/setting", "/pages/public/richtext",
            "/pages/public/error", "/pages/feedback/list", "/pages/feedback/create", "/pages/feedback/detail");

    static void validate(Map<String, Object> property, Map<String, Object> home) {
        require(property != null, "property");
        require(home != null, "home");
        if (property.containsKey("tabBar")) {
            String path = "property.tabBar.items";
            Map<?, ?> tab = object(property.get("tabBar"), "property.tabBar");
            List<?> items = list(tab.get("items"), path);
            require(items.size() == TABS.size(), path);
            Set<Object> seen = new HashSet<>();
            for (int i = 0; i < items.size(); i++) {
                String key = path + "[" + i + "]";
                Map<?, ?> item = object(items.get(i), key);
                Object text = item.get("text");
                require(text instanceof String && !text.toString().trim().isEmpty(), key + ".text");
                require(TABS.contains(item.get("url")) && seen.add(item.get("url")), key + ".url");
            }
        }
        if (home.isEmpty()) {
            return;
        }
        for (String key : Arrays.asList("page", "navigationBar")) {
            if (home.containsKey(key)) {
                object(home.get(key), "home." + key);
            }
        }
        List<?> blocks = list(home.get("components"), "home.components");
        for (int i = 0; i < blocks.size(); i++) {
            String path = "home.components[" + i + "]";
            Map<?, ?> block = object(blocks.get(i), path);
            Object id = block.get("id");
            require(BLOCKS.contains(id), path + ".id");
            path += ".property";
            Map<?, ?> data = object(block.get("property"), path);
            if (data.containsKey("style")) {
                object(data.get("style"), path + ".style");
            }
            if ("MenuSwiper".equals(id)) {
                for (String key : Arrays.asList("row", "column")) {
                    Object dimension = data.get(key);
                    require(dimension instanceof Integer && (Integer) dimension > 0, path + "." + key);
                }
            }
            if (id.toString().startsWith("Menu") || "FloatingActionButton".equals(id)) {
                List<?> items = list(data.get("list"), path + ".list");
                require(!items.isEmpty(), path + ".list");
                for (int j = 0; j < items.size(); j++) {
                    String key = path + ".list[" + j + "]";
                    require(object(items.get(j), key).containsKey("url"), key + ".url");
                }
            }
            if (Arrays.asList("Carousel", "NoticeBar", "Popover", "MagicCube", "HotZone").contains(id)) {
                String key = "Carousel".equals(id) ? "items" : "NoticeBar".equals(id) ? "contents" : "list";
                List<?> elements = list(data.get(key), path + "." + key);
                require(!elements.isEmpty(), path + "." + key);
                for (int j = 0; j < elements.size(); j++) {
                    Map<?, ?> entry = object(elements.get(j), path + "." + key + "[" + j + "]");
                    if ("NoticeBar".equals(id)) {
                        Object text = entry.get("text");
                        require(text instanceof String && !text.toString().trim().isEmpty(), path + ".contents[" + j + "].text");
                    }
                }
            }
        }
        validateLinks(home, "home", 0);
    }

    private static void validateLinks(Object node, String path, int depth) {
        require(depth < 16, path);
        if (node instanceof List) {
            int i = 0;
            for (Object item : (List<?>) node) {
                validateLinks(item, path + "[" + i++ + "]", depth + 1);
            }
        } else if (node instanceof Map) {
            ((Map<?, ?>) node).forEach((key, value) -> {
                if ("url".equals(key)) {
                    require(value instanceof String && validRoute((String) value), path + ".url");
                } else {
                    validateLinks(value, path + "." + key, depth + 1);
                }
            });
        }
    }

    private static boolean validRoute(String value) {
        String path = value.split("[?]", 2)[0];
        if (TABS.contains(path) || PAGES.contains(path)) {
            return true;
        }
        try {
            URI uri = URI.create(value);
            return "https".equals(uri.getScheme()) && uri.getHost() != null && uri.getUserInfo() == null;
        } catch (IllegalArgumentException ignored) {
            return false;
        }
    }

    private static List<?> list(Object value, String path) {
        require(value instanceof List, path);
        return (List<?>) value;
    }

    private static Map<?, ?> object(Object value, String path) {
        require(value instanceof Map, path);
        return (Map<?, ?>) value;
    }

    private static void require(boolean valid, String path) {
        if (!valid) {
            throw new ServiceException(400, "装修配置无效，请检查 " + path);
        }
    }
}
