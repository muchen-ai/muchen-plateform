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
    ErrorCode INDICATOR_CODE_INVALID = new ErrorCode(1_006_001_004, "指标编码只能包含字母、数字、下划线和短横线");
    ErrorCode INDICATOR_PARENT_NOT_EXISTS = new ErrorCode(1_006_001_005, "父指标不存在");
    ErrorCode INDICATOR_DEPT_NOT_EXISTS = new ErrorCode(1_006_001_006, "归属部门不存在或已停用");
    ErrorCode INDICATOR_IMPORT_INVALID = new ErrorCode(1_006_001_007, "指标导入数据存在错误");
    ErrorCode INDICATOR_THRESHOLD_NOT_SUPPORTED = new ErrorCode(1_006_001_008, "文本型指标不能配置数值范围");
    ErrorCode INDICATOR_PARENT_CYCLE = new ErrorCode(1_006_001_009, "指标父级不能指向自身");

    ErrorCode TEMPLATE_NOT_EXISTS = new ErrorCode(1_006_002_000, "报表模板不存在");
    ErrorCode TEMPLATE_NAME_DUPLICATE = new ErrorCode(1_006_002_001, "报表模板已存在");
    ErrorCode TEMPLATE_DEPT_NOT_EXISTS = new ErrorCode(1_006_002_002, "制发部门不存在或已停用");
    ErrorCode TEMPLATE_HAS_FIELDS = new ErrorCode(1_006_002_003, "模板存在字段，无法删除");
    ErrorCode TEMPLATE_INDICATOR_NOT_EXISTS = new ErrorCode(1_006_002_004, "模板指标不存在或已停用");
    ErrorCode TEMPLATE_FIELD_DUPLICATE = new ErrorCode(1_006_002_005, "模板已包含该指标");
    ErrorCode TEMPLATE_RULE_NOT_SUPPORTED = new ErrorCode(1_006_002_006, "不支持该汇总规则");
    ErrorCode TEMPLATE_FIXED_VALUE_INVALID = new ErrorCode(1_006_002_007, "固定值规则必须配置固定值");
    ErrorCode TASK_NOT_EXISTS = new ErrorCode(1_006_003_000, "填报任务不存在");
    ErrorCode TASK_STATUS_INVALID = new ErrorCode(1_006_003_001, "当前任务状态不允许此操作");
    ErrorCode TASK_ACCESS_DENIED = new ErrorCode(1_006_003_002, "无权访问该填报任务");
    ErrorCode TASK_DEADLINE_INVALID = new ErrorCode(1_006_003_003, "任务截止时间无效");
    ErrorCode TASK_DUPLICATE = new ErrorCode(1_006_003_004, "该部门该期次任务已存在");
    ErrorCode TASK_PERIOD_INVALID = new ErrorCode(1_006_003_005, "任务期次格式与填报频率不匹配");
    ErrorCode TASK_TEMPLATE_INVALID = new ErrorCode(1_006_003_006, "报表模板不存在或已停用");
    ErrorCode TASK_DEPT_NOT_EXISTS = new ErrorCode(1_006_003_007, "填报部门不存在或已停用");
    ErrorCode TASK_FIELD_INVALID = new ErrorCode(1_006_003_008, "模板字段不存在或已停用");
    ErrorCode TASK_RETURN_REASON_REQUIRED = new ErrorCode(1_006_003_009, "退回任务必须填写原因");

    ErrorCode REPORT_REQUIRED_FIELD_MISSING = new ErrorCode(1_006_004_000, "存在未填写的必填指标");
    ErrorCode REPORT_VALUE_INVALID = new ErrorCode(1_006_004_001, "填报值格式或范围不正确");
    ErrorCode REPORT_DATA_NOT_EXISTS = new ErrorCode(1_006_004_006, "填报字段不存在");
    ErrorCode REPORT_INTAKE_INVALID = new ErrorCode(1_006_004_007, "批量接入数据存在错误");
    ErrorCode REPORT_INTAKE_FILE_INVALID = new ErrorCode(1_006_004_008, "批量接入文件仅支持有效 JSON 文件");
    ErrorCode ATTACHMENT_NOT_EXISTS = new ErrorCode(1_006_004_002, "附件不存在");
    ErrorCode ATTACHMENT_ACCESS_DENIED = new ErrorCode(1_006_004_003, "无权访问该附件");
    ErrorCode ATTACHMENT_TYPE_NOT_SUPPORTED = new ErrorCode(1_006_004_004, "附件类型不支持");
    ErrorCode ATTACHMENT_SIZE_EXCEEDED = new ErrorCode(1_006_004_005, "附件大小超过限制");

    ErrorCode SUMMARY_NOT_EXISTS = new ErrorCode(1_006_005_000, "汇总结果不存在");
    ErrorCode SUMMARY_RULE_NOT_SUPPORTED = new ErrorCode(1_006_005_001, "不支持该汇总规则");
    ErrorCode SUMMARY_PERIOD_INVALID = new ErrorCode(1_006_005_002, "汇总期次不能为空");
    ErrorCode MCP_ACTION_NOT_SUPPORTED = new ErrorCode(1_006_006_000, "不支持该 MCP 操作");
    ErrorCode MCP_SERVICE_UNAVAILABLE = new ErrorCode(1_006_006_001, "MCP 服务暂不可用");
    ErrorCode MCP_ACCESS_DENIED = new ErrorCode(1_006_006_002, "无权管理 MCP 服务");
    ErrorCode MOBILE_ALERT_NOT_EXISTS = new ErrorCode(1_006_007_000, "风险预警不存在");

    ErrorCode RESPONSIBILITY_IMPORT_INVALID = new ErrorCode(1_006_008_000, "责任清单导入数据存在错误");
    ErrorCode RESPONSIBILITY_DEPT_MAPPING_REQUIRED = new ErrorCode(1_006_008_001, "请先完成责任部门映射");
    ErrorCode RESPONSIBILITY_NOT_EXISTS = new ErrorCode(1_006_008_002, "数据责任项不存在");
    ErrorCode RESPONSIBILITY_CONFIG_INVALID = new ErrorCode(1_006_008_003, "责任项配置不完整");
    ErrorCode RESPONSIBILITY_FILE_INVALID = new ErrorCode(1_006_008_004, "责任清单文件格式无效或缺少必要表头");

    ErrorCode COLLECTION_PLAN_INVALID = new ErrorCode(1_006_009_000, "采集计划配置无效");
    ErrorCode COLLECTION_PLAN_RESPONSIBILITY_NOT_EXISTS = new ErrorCode(1_006_009_001, "采集计划关联的责任项不存在");
    ErrorCode COLLECTION_PLAN_PERIOD_INVALID = new ErrorCode(1_006_009_002, "采集计划期次或截止时间无效");
}
