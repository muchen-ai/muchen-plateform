package cn.iocoder.yudao.module.eco.service.access;

import lombok.Getter;

import java.util.Objects;

/**
 * 任务授权所需的最小业务范围。
 *
 * <p>Controller 只传任务所属部门，不传用户或角色；身份始终从当前登录上下文解析。</p>
 */
@Getter
public final class EcoTaskScope {

    private final Long departmentId;

    public EcoTaskScope(Long departmentId) {
        this.departmentId = Objects.requireNonNull(departmentId, "departmentId");
    }
}
