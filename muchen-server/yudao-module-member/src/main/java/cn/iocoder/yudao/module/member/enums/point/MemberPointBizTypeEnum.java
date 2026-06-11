package cn.iocoder.yudao.module.member.enums.point;

import cn.hutool.core.util.EnumUtil;
import cn.iocoder.yudao.framework.common.core.ArrayValuable;
import lombok.AllArgsConstructor;
import lombok.Getter;

import java.util.Objects;

/**
 * 会员积分的业务类型枚举
 *
 * @author 芋道源码
 */
@AllArgsConstructor
@Getter
public enum MemberPointBizTypeEnum implements ArrayValuable<Integer> {

    SIGN(1, "签到", "签到获得 {} 积分", true),
    ADMIN(2, "管理员修改", "管理员修改 {} 积分", true),

    ORDER_USE(11, "业务积分抵扣", "业务场景使用 {} 积分", false),
    ORDER_USE_CANCEL(12, "业务积分抵扣撤销", "业务撤销，退还 {} 积分", true),
    ORDER_USE_CANCEL_ITEM(13, "业务积分部分撤销", "业务部分撤销，退还 {} 积分", true),

    ORDER_GIVE(21, "业务积分奖励", "业务完成获得 {} 积分", true),
    ORDER_GIVE_CANCEL(22, "业务积分奖励撤销", "业务撤销，扣除奖励的 {} 积分", false),
    ORDER_GIVE_CANCEL_ITEM(23, "业务积分奖励部分撤销", "业务部分撤销，扣除奖励的 {} 积分", false)
    ;

    /**
     * 类型
     */
    private final Integer type;
    /**
     * 名字
     */
    private final String name;
    /**
     * 描述
     */
    private final String description;
    /**
     * 是否为扣减积分
     */
    private final boolean add;

    @Override
    public Integer[] array() {
        return new Integer[0];
    }

    public static MemberPointBizTypeEnum getByType(Integer type) {
        return EnumUtil.getBy(MemberPointBizTypeEnum.class,
                e -> Objects.equals(type, e.getType()));
    }

}
