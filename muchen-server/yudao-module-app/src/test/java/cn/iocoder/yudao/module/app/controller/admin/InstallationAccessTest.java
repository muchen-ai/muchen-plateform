package cn.iocoder.yudao.module.app.controller.admin;

import cn.iocoder.yudao.framework.security.core.LoginUser;
import cn.iocoder.yudao.framework.tenant.core.context.TenantContextHolder;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;

import static org.junit.jupiter.api.Assertions.*;

class InstallationAccessTest {

    @AfterEach
    void clearContext() {
        TenantContextHolder.clear();
        SecurityContextHolder.clearContext();
    }

    @Test
    void platformLoginAndCurrentTenantMustBothMatch() {
        InstallationAccess access = new InstallationAccess();
        TenantContextHolder.setTenantId(1L);
        assertFalse(access.allowed());
        LoginUser user = new LoginUser();
        user.setTenantId(2L);
        SecurityContextHolder.getContext().setAuthentication(
                new UsernamePasswordAuthenticationToken(user, null));
        assertFalse(access.allowed());
        user.setTenantId(1L);
        assertTrue(access.allowed());
        TenantContextHolder.setTenantId(2L);
        assertFalse(access.allowed());
    }
}
