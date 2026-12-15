package cn.iocoder.yudao.server;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.core.env.Environment;
import org.springframework.util.Assert;

import java.nio.charset.StandardCharsets;

@SuppressWarnings("SpringComponentScan")
@SpringBootApplication(scanBasePackages = {"${yudao.info.base-package}.server", "${yudao.info.base-package}.module"})
public class MuchenServerApplication {

    public static void main(String[] args) {
        SpringApplication application = new SpringApplication(MuchenServerApplication.class);
        application.addInitializers(context -> validateEnvironment(context.getEnvironment()));
        application.run(args);
    }

    static void validateEnvironment(Environment env) {
        String[] profiles = env.getActiveProfiles();
        Assert.state(profiles.length == 1, "请明确选择一个环境 local、dev 或 prod");
        if ("local".equals(profiles[0]) || "dev".equals(profiles[0])) {
            return;
        }
        Assert.state("prod".equals(profiles[0]), "未知的运行环境");
        for (String key : new String[] {"MUCHEN_DB_URL", "MUCHEN_DB_USER", "MUCHEN_DB_PASSWORD",
                "MUCHEN_REDIS_HOST", "MUCHEN_REDIS_PASSWORD", "MUCHEN_ENCRYPTOR_KEY", "MUCHEN_ADMIN_ORIGIN"}) {
            Assert.hasText(env.getProperty(key), "缺少生产配置 " + key);
        }
        String secret = env.getRequiredProperty("mybatis-plus.encryptor.password");
        int size = secret.getBytes(StandardCharsets.UTF_8).length;
        Assert.state(size == 16 || size == 24 || size == 32, "MUCHEN_ENCRYPTOR_KEY 须为 16、24 或 32 字节");
        Assert.state(env.getRequiredProperty("yudao.web.admin-ui.url").startsWith("https://"), "后台必须配置 HTTPS");
        Assert.state(!env.getProperty("yudao.security.mock-enable", Boolean.class, false)
                && env.getProperty("yudao.captcha.enable", Boolean.class, true)
                && env.getProperty("spring.flyway.enabled", Boolean.class, true), "生产环境须关闭模拟登录、开启验证码与迁移");
        int start = env.getRequiredProperty("yudao.sms-code.begin-code", Integer.class);
        int end = env.getRequiredProperty("yudao.sms-code.end-code", Integer.class);
        Assert.state(start >= 100000 && end <= 999999 && end - start >= 100000, "生产环境必须使用随机六位短信码");
    }
}
