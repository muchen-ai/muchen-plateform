package cn.iocoder.yudao.module.app.controller.admin;

import cn.iocoder.yudao.framework.security.core.LoginUser;
import cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils;
import cn.iocoder.yudao.framework.tenant.core.context.TenantContextHolder;
import org.springframework.stereotype.Component;

/** 品牌与装修属于整个部署，仅平台租户自身的授权账号可以管理。 */
@Component
public class InstallationAccess {

    public boolean allowed() {
        LoginUser user = SecurityFrameworkUtils.getLoginUser();
        return user != null && Long.valueOf(1L).equals(user.getTenantId())
                && Long.valueOf(1L).equals(TenantContextHolder.getTenantId());
    }

}
