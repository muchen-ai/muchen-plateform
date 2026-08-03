package cn.iocoder.yudao.module.eco.service.mcp;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoMcpServiceImplTest {

    @Mock
    private EcoAccessService accessService;
    @Mock
    private EcoMcpRuntime runtime;

    private EcoMcpServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new EcoMcpServiceImpl();
        TestField.set(service, "accessService", accessService);
        TestField.set(service, "runtime", runtime);
    }

    @Test
    void nonAdminCannotControlMcp() {
        when(accessService.isSystemAdmin(7L)).thenReturn(false);

        assertThrows(ServiceException.class, () -> service.start(7L));
        verify(runtime, never()).start();
    }

    @Test
    void adminCanStartAndReadStatus() {
        EcoMcpStatus status = EcoMcpStatus.stopped();
        when(accessService.isSystemAdmin(7L)).thenReturn(true);
        when(runtime.status()).thenReturn(status);

        assertEquals(status, service.start(7L));
        verify(runtime).start();
        assertEquals(status, service.getStatus(7L));
    }

    @Test
    void adminCanStop() {
        when(accessService.isSystemAdmin(7L)).thenReturn(true);

        service.stop(7L);

        verify(runtime).stop();
    }

    private static final class TestField {
        static void set(Object target, String name, Object value) {
            try {
                java.lang.reflect.Field field = target.getClass().getDeclaredField(name);
                field.setAccessible(true);
                field.set(target, value);
            } catch (ReflectiveOperationException ex) {
                throw new AssertionError(ex);
            }
        }
    }
}
