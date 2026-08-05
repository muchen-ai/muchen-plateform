package cn.iocoder.yudao.module.eco.dal.dataobject.responsibility;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

/** 责任项周期采集规则。 */
@TableName("eco_responsibility_frequency")
@KeySequence("eco_responsibility_frequency_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoResponsibilityFrequencyDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long responsibilityId;
    private String frequency;
    private String triggerMode;
    private Integer deadlineOffsetDays;
    private Boolean autoGenerate;
    private Integer status;
}
