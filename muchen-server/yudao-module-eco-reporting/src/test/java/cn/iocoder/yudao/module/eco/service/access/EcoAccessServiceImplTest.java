package cn.iocoder.yudao.module.eco.service.access;

import cn.iocoder.yudao.framework.common.enums.CommonStatusEnum;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.permission.PermissionApi;
import cn.iocoder.yudao.module.system.api.user.AdminUserApi;
import cn.iocoder.yudao.module.system.api.user.dto.AdminUserRespDTO;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.junit.jupiter.api.extension.ExtendWith;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoAccessServiceImplTest {

    @Mock
    private PermissionApi permissionApi;
    @Mock
    private AdminUserApi adminUserApi;

    private EcoAccessService accessService;

    @BeforeEach
    void setUp() {
        accessService = new EcoAccessServiceImpl(permissionApi, adminUserApi);
    }

    @Test
    void systemAdminCanWriteAnotherDepartmentTask() {
        long userId = 1L;
        when(adminUserApi.getUser(userId)).thenReturn(user(userId, 100L, CommonStatusEnum.ENABLE.getStatus()));
        when(permissionApi.hasAnyRoles(eq(userId), eq("super_admin"))).thenReturn(true);

        assertDoesNotThrow(() -> accessService.requireTaskWritable(userId, new EcoTaskScope(200L)));
    }

    @Test
    void reporterCanWriteOwnDepartmentTask() {
        long userId = 2L;
        when(adminUserApi.getUser(userId)).thenReturn(user(userId, 100L, CommonStatusEnum.ENABLE.getStatus()));
        when(permissionApi.hasAnyRoles(eq(userId), eq("super_admin"))).thenReturn(false);
        when(permissionApi.hasAnyRoles(eq(userId), eq("reporter"))).thenReturn(true);

        assertDoesNotThrow(() -> accessService.requireTaskWritable(userId, new EcoTaskScope(100L)));
    }

    @Test
    void reporterCannotWriteAnotherDepartmentTask() {
        long userId = 2L;
        when(adminUserApi.getUser(userId)).thenReturn(user(userId, 100L, CommonStatusEnum.ENABLE.getStatus()));
        when(permissionApi.hasAnyRoles(eq(userId), eq("super_admin"))).thenReturn(false);
        when(permissionApi.hasAnyRoles(eq(userId), eq("reporter"))).thenReturn(true);

        ServiceException exception = assertThrows(ServiceException.class,
                () -> accessService.requireTaskWritable(userId, new EcoTaskScope(200L)));
        assertEquals(ErrorCodeConstants.TASK_ACCESS_DENIED.getCode(), exception.getCode());
    }

    @Test
    void userWithoutDepartmentCannotWriteTask() {
        long userId = 3L;
        when(adminUserApi.getUser(userId)).thenReturn(user(userId, null, CommonStatusEnum.ENABLE.getStatus()));
        when(permissionApi.hasAnyRoles(eq(userId), eq("super_admin"))).thenReturn(false);
        when(permissionApi.hasAnyRoles(eq(userId), eq("reporter"))).thenReturn(true);

        assertThrows(ServiceException.class,
                () -> accessService.requireTaskWritable(userId, new EcoTaskScope(100L)));
    }

    @Test
    void disabledUserCannotWriteTaskEvenWithReporterRole() {
        long userId = 4L;
        when(adminUserApi.getUser(userId)).thenReturn(user(userId, 100L, CommonStatusEnum.DISABLE.getStatus()));

        assertThrows(ServiceException.class,
                () -> accessService.requireTaskWritable(userId, new EcoTaskScope(100L)));
    }

    private static AdminUserRespDTO user(Long id, Long deptId, Integer status) {
        return new AdminUserRespDTO().setId(id).setDeptId(deptId).setStatus(status);
    }
}
