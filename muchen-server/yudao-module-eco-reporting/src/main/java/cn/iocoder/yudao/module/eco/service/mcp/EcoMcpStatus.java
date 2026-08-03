package cn.iocoder.yudao.module.eco.service.mcp;

import lombok.EqualsAndHashCode;
import lombok.Getter;

import java.time.LocalDateTime;

/** MCP 服务状态快照。仅包含固定服务标识，不暴露命令或路径。 */
@Getter
@EqualsAndHashCode
public final class EcoMcpStatus {

    private static final String SERVICE_ID = "eco-reporting-mcp";
    private static final String SERVICE_NAME = "区域指标采集 MCP 服务";

    private final String serviceId;
    private final String serviceName;
    private final EcoMcpStateEnum state;
    private final LocalDateTime changedAt;

    public EcoMcpStatus(String serviceId, String serviceName, EcoMcpStateEnum state,
                        LocalDateTime changedAt) {
        this.serviceId = serviceId;
        this.serviceName = serviceName;
        this.state = state;
        this.changedAt = changedAt;
    }

    public static EcoMcpStatus stopped() {
        return new EcoMcpStatus(SERVICE_ID, SERVICE_NAME, EcoMcpStateEnum.STOPPED, LocalDateTime.now());
    }

    static EcoMcpStatus of(EcoMcpStateEnum state, LocalDateTime changedAt) {
        return new EcoMcpStatus(SERVICE_ID, SERVICE_NAME, state, changedAt);
    }
}
