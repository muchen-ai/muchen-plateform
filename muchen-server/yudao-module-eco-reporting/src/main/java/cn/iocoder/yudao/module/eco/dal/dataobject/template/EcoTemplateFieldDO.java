package cn.iocoder.yudao.module.eco.dal.dataobject.template;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.math.BigDecimal;

/** 区域填报模板字段。 */
@TableName("eco_template_field")
@KeySequence("eco_template_field_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoTemplateFieldDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long templateId;
    private Long indicatorId;
    private String aggregateRule;
    private BigDecimal aggregateFixedValue;
    private Integer sort;
    private Boolean required;
}
