package cn.iocoder.yudao.module.eco.enums;

import cn.iocoder.yudao.framework.common.exception.ErrorCode;

/**
 * 区域指标采集平台错误码。
 *
 * <p>eco 业务统一使用 1-006 段，避免与现有 system、member 模块冲突。</p>
 */
public interface ErrorCodeConstants {

    ErrorCode INDICATOR_NOT_EXISTS = new ErrorCode(1_006_001_000, "指标不存在");
    ErrorCode INDICATOR_CODE_DUPLICATE = new ErrorCode(1_006_001_001, "指标编码已存在");
    ErrorCode INDICATOR_HAS_CHILDREN = new ErrorCode(1_006_001_002, "存在子指标，无法删除");
    ErrorCode INDICATOR_VALUE_RANGE_INVALID = new ErrorCode(1_006_001_003, "指标最小值不能大于最大值");

    ErrorCode TEMPLATE_NOT_EXISTS = new ErrorCode(1_006_002_000, "报表模板不存在");
    ErrorCode TEMPLATE_NAME_DUPLICATE = new ErrorCode(1_006_002_001, "报表模板已存在");
    ErrorCode TASK_NOT_EXISTS = new ErrorCode(1_006_003_000, "填报任务不存在");
    ErrorCode TASK_STATUS_INVALID = new ErrorCode(1_006_003_001, "当前任务状态不允许此操作");
    ErrorCode TASK_ACCESS_DENIED = new ErrorCode(1_006_003_002, "无权访问该填报任务");
    ErrorCode TASK_DEADLINE_INVALID = new ErrorCode(1_006_003_003, "任务截止时间无效");

    ErrorCode REPORT_REQUIRED_FIELD_MISSING = new ErrorCode(1_006_004_000, "存在未填写的必填指标");
    ErrorCode REPORT_VALUE_INVALID = new ErrorCode(1_006_004_001, "填报值格式或范围不正确");
    ErrorCode ATTACHMENT_NOT_EXISTS = new ErrorCode(1_006_004_002, "附件不存在");
    ErrorCode ATTACHMENT_ACCESS_DENIED = new ErrorCode(1_006_004_003, "无权访问该附件");
    ErrorCode ATTACHMENT_TYPE_NOT_SUPPORTED = new ErrorCode(1_006_004_004, "附件类型不支持");
    ErrorCode ATTACHMENT_SIZE_EXCEEDED = new ErrorCode(1_006_004_005, "附件大小超过限制");

    ErrorCode SUMMARY_NOT_EXISTS = new ErrorCode(1_006_005_000, "汇总结果不存在");
    ErrorCode SUMMARY_RULE_NOT_SUPPORTED = new ErrorCode(1_006_005_001, "不支持该汇总规则");
    ErrorCode MCP_ACTION_NOT_SUPPORTED = new ErrorCode(1_006_006_000, "不支持该 MCP 操作");
    ErrorCode MCP_SERVICE_UNAVAILABLE = new ErrorCode(1_006_006_001, "MCP 服务暂不可用");
}
