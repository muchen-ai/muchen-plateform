package cn.iocoder.yudao.module.eco.controller.admin.mcp.vo;

import cn.iocoder.yudao.module.eco.service.mcp.EcoMcpStateEnum;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.time.LocalDateTime;

@Schema(description = "管理后台 - MCP 服务状态 Response VO")
@Data
public class EcoMcpStatusRespVO {

    @Schema(description = "固定服务标识", example = "eco-reporting-mcp")
    private String serviceId;

    @Schema(description = "服务名称", example = "区域指标采集 MCP 服务")
    private String serviceName;

    @Schema(description = "服务状态", example = "RUNNING")
    private EcoMcpStateEnum state;

    @Schema(description = "状态变更时间")
    private LocalDateTime changedAt;
}
