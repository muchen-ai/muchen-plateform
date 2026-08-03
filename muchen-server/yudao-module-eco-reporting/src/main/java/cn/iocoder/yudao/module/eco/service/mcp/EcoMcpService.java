package cn.iocoder.yudao.module.eco.service.mcp;

/** MCP 管理业务。 */
public interface EcoMcpService {

    EcoMcpStatus getStatus(Long userId);

    EcoMcpStatus start(Long userId);

    void stop(Long userId);
}
