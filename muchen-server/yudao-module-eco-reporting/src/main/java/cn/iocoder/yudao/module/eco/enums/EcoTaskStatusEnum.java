package cn.iocoder.yudao.module.eco.enums;

import lombok.AllArgsConstructor;
import lombok.Getter;

/** 指标填报任务状态。 */
@Getter
@AllArgsConstructor
public enum EcoTaskStatusEnum {

    PENDING(10, "已下发"),
    DRAFT(20, "草稿"),
    SUBMITTED(30, "已提交"),
    REVIEWING(40, "审核中"),
    RETURNED(50, "已退回"),
    COMPLETED(60, "已完成"),
    REVOKED(70, "已撤销");

    private final Integer status;
    private final String name;
}
