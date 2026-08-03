package cn.iocoder.yudao.module.eco.controller.admin.mcp;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.mcp.vo.EcoMcpStatusRespVO;
import cn.iocoder.yudao.module.eco.service.mcp.EcoMcpService;
import cn.iocoder.yudao.module.eco.service.mcp.EcoMcpStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

/** 管理后台 - 固定 MCP 服务。 */
@Tag(name = "管理后台 - MCP 服务")
@RestController
@RequestMapping("/eco/mcp")
@Validated
public class AdminEcoMcpController {

    @Resource
    private EcoMcpService mcpService;

    @GetMapping("/status")
    @Operation(summary = "查询 MCP 服务状态")
    @PreAuthorize("@ss.hasPermission('eco:mcp:manage')")
    public CommonResult<EcoMcpStatusRespVO> status() {
        return success(toVO(mcpService.getStatus(getLoginUserId())));
    }

    @PostMapping("/start")
    @Operation(summary = "启动固定 MCP 服务")
    @PreAuthorize("@ss.hasPermission('eco:mcp:manage')")
    public CommonResult<EcoMcpStatusRespVO> start() {
        return success(toVO(mcpService.start(getLoginUserId())));
    }

    @PostMapping("/stop")
    @Operation(summary = "停止固定 MCP 服务")
    @PreAuthorize("@ss.hasPermission('eco:mcp:manage')")
    public CommonResult<Boolean> stop() {
        mcpService.stop(getLoginUserId());
        return success(true);
    }

    private static EcoMcpStatusRespVO toVO(EcoMcpStatus status) {
        return BeanUtils.toBean(status, EcoMcpStatusRespVO.class);
    }
}
