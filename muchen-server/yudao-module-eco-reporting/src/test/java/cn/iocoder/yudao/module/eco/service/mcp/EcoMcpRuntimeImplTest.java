package cn.iocoder.yudao.module.eco.service.mcp;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;

class EcoMcpRuntimeImplTest {

    @Test
    void fixedRuntimeSupportsOnlyLifecycleStateChanges() {
        EcoMcpRuntimeImpl runtime = new EcoMcpRuntimeImpl();

        assertEquals(EcoMcpStateEnum.STOPPED, runtime.status().getState());
        runtime.start();
        assertEquals(EcoMcpStateEnum.RUNNING, runtime.status().getState());
        runtime.stop();
        assertEquals(EcoMcpStateEnum.STOPPED, runtime.status().getState());
        assertEquals("eco-reporting-mcp", runtime.status().getServiceId());
    }
}
