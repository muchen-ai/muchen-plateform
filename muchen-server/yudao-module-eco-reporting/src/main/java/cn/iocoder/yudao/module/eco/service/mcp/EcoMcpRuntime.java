package cn.iocoder.yudao.module.eco.service.mcp;

/**
 * MCP 运行时适配器。
 *
 * <p>控制层只允许操作这个固定服务，运行时适配器不接收浏览器传入的命令、路径或参数。
 * 部署环境如使用容器编排，可替换此适配器绑定受控服务单元。</p>
 */
public interface EcoMcpRuntime {

    EcoMcpStatus status();

    void start();

    void stop();
}
