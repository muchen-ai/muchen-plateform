package cn.iocoder.yudao.module.eco.dal.dataobject.indicator;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.math.BigDecimal;

/** 区域指标。 */
@TableName("eco_indicator")
@KeySequence("eco_indicator_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoIndicatorDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long parentId;
    private String name;
    private String code;
    private Integer level;
    private String unit;
    private String dataType;
    private Long deptId;
    private BigDecimal minValue;
    private BigDecimal maxValue;
    private Integer sort;
    private Integer status;
}
