package cn.iocoder.yudao.module.eco.service.mcp;

import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import org.springframework.stereotype.Service;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 固定 MCP 服务管理实现。 */
@Service
@Validated
public class EcoMcpServiceImpl implements EcoMcpService {

    @Resource
    private EcoAccessService accessService;
    @Resource
    private EcoMcpRuntime runtime;

    @Override
    public EcoMcpStatus getStatus(Long userId) {
        requireAdmin(userId);
        return runtime.status();
    }

    @Override
    public EcoMcpStatus start(Long userId) {
        requireAdmin(userId);
        runtime.start();
        return runtime.status();
    }

    @Override
    public void stop(Long userId) {
        requireAdmin(userId);
        runtime.stop();
    }

    private void requireAdmin(Long userId) {
        if (!accessService.isSystemAdmin(userId)) {
            throw exception(ErrorCodeConstants.MCP_ACCESS_DENIED);
        }
    }
}
