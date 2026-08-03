package cn.iocoder.yudao.module.eco.service.mcp;

import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.concurrent.atomic.AtomicReference;

/**
 * 本地受控运行时。
 *
 * <p>默认仅维护固定服务的控制面状态，不执行任意操作系统命令；生产部署可注入同一接口的
 * 容器编排适配器。这样管理接口不会成为命令执行入口。</p>
 */
@Component
public class EcoMcpRuntimeImpl implements EcoMcpRuntime {

    private final AtomicReference<EcoMcpStateEnum> state = new AtomicReference<>(EcoMcpStateEnum.STOPPED);
    private volatile LocalDateTime changedAt = LocalDateTime.now();

    @Override
    public EcoMcpStatus status() {
        return EcoMcpStatus.of(state.get(), changedAt);
    }

    @Override
    public void start() {
        state.set(EcoMcpStateEnum.RUNNING);
        changedAt = LocalDateTime.now();
    }

    @Override
    public void stop() {
        state.set(EcoMcpStateEnum.STOPPED);
        changedAt = LocalDateTime.now();
    }
}
