package cn.iocoder.yudao.server;

import org.springframework.boot.autoconfigure.flyway.FlywayMigrationStrategy;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.env.Environment;
import org.springframework.core.env.Profiles;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.util.Assert;

@Configuration
public class DatabaseMigration {

    @Bean
    FlywayMigrationStrategy migrateApplication(Environment env) {
        return flyway -> {
            JdbcTemplate db = new JdbcTemplate(flyway.getConfiguration().getDataSource());
            // Do not silently baseline an empty database or a different application.
            db.queryForList("SELECT id, tenant_id, share, theme FROM app_config LIMIT 0");
            db.queryForList("SELECT id, used, home, user_page FROM app_decorate_template LIMIT 0");
            db.queryForList("SELECT id, tenant_id, mobile FROM member_user LIMIT 0");
            db.queryForList("SELECT id, component, permission FROM system_menu LIMIT 0");
            db.queryForList("SELECT id, code, tenant_id FROM system_role LIMIT 0");
            db.queryForList("SELECT role_id, menu_id, tenant_id FROM system_role_menu LIMIT 0");
            if (env.acceptsProfiles(Profiles.of("prod"))) {
                checkProductionData(db);
            }
            if (db.queryForObject("SELECT COUNT(*) FROM information_schema.tables WHERE table_schema=DATABASE() "
                    + "AND table_name='flyway_schema_history'", Integer.class) == 0) {
                flyway.baseline();
            }
            flyway.migrate();
        };
    }

    private void checkProductionData(JdbcTemplate db) {
        String sql = "SELECT u.password FROM system_users u JOIN system_user_role ur ON ur.user_id=u.id "
                + "JOIN system_role r ON r.id=ur.role_id WHERE r.code='super_admin' AND u.tenant_id=1 "
                + "AND u.status=0 AND u.deleted=0 AND ur.deleted=0 AND r.deleted=0";
        java.util.List<String> passwords = db.queryForList(sql, String.class);
        Assert.state(!passwords.isEmpty(), "请先配置正式管理员");
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        for (String password : passwords) {
            Assert.state(password.startsWith("$2") && !encoder.matches("admin123", password), "请替换本地管理员密码");
        }
        Assert.state(db.queryForObject("SELECT COUNT(*) FROM system_sms_template t JOIN system_sms_channel c "
                + "ON t.channel_id=c.id WHERE t.code='user-sms-login' AND t.status=0 AND c.status=0 "
                + "AND t.deleted=0 AND c.deleted=0 AND c.code NOT LIKE 'DEBUG%' AND c.api_key<>''",
                Integer.class) > 0, "请配置正式会员登录短信模板及渠道");
    }
}
