package cn.iocoder.yudao.module.eco.service.access;

import cn.iocoder.yudao.framework.common.enums.CommonStatusEnum;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.permission.PermissionApi;
import cn.iocoder.yudao.module.system.api.user.AdminUserApi;
import cn.iocoder.yudao.module.system.api.user.dto.AdminUserRespDTO;
import org.springframework.stereotype.Service;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/**
 * 只解释标准 system 用户、角色和部门，不读取旧 Hami 身份表。
 */
@Service
public class EcoAccessServiceImpl implements EcoAccessService {

    private static final String SYSTEM_ADMIN_ROLE = "super_admin";
    private static final String REPORTER_ROLE = "reporter";

    private final PermissionApi permissionApi;
    private final AdminUserApi adminUserApi;

    public EcoAccessServiceImpl(PermissionApi permissionApi, AdminUserApi adminUserApi) {
        this.permissionApi = permissionApi;
        this.adminUserApi = adminUserApi;
    }

    @Override
    public void requireTaskReadable(Long userId, EcoTaskScope taskScope) {
        requireTaskAccess(userId, taskScope);
    }

    @Override
    public void requireTaskWritable(Long userId, EcoTaskScope taskScope) {
        requireTaskAccess(userId, taskScope);
    }

    @Override
    public boolean isSystemAdmin(Long userId) {
        if (userId == null) {
            return false;
        }
        AdminUserRespDTO user = adminUserApi.getUser(userId);
        return isEnabled(user) && permissionApi.hasAnyRoles(userId, SYSTEM_ADMIN_ROLE);
    }

    private void requireTaskAccess(Long userId, EcoTaskScope taskScope) {
        AdminUserRespDTO user = userId == null ? null : adminUserApi.getUser(userId);
        if (!isEnabled(user) || taskScope == null) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
        if (permissionApi.hasAnyRoles(userId, SYSTEM_ADMIN_ROLE)) {
            return;
        }
        if (!permissionApi.hasAnyRoles(userId, REPORTER_ROLE)
                || user.getDeptId() == null
                || !user.getDeptId().equals(taskScope.getDepartmentId())) {
            throw exception(ErrorCodeConstants.TASK_ACCESS_DENIED);
        }
    }

    private static boolean isEnabled(AdminUserRespDTO user) {
        return user != null && CommonStatusEnum.isEnable(user.getStatus());
    }
}
