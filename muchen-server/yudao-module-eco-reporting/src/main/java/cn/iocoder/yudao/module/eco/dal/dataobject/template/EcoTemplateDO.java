package cn.iocoder.yudao.module.eco.dal.dataobject.template;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

/** 区域填报模板。 */
@TableName("eco_report_template")
@KeySequence("eco_report_template_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoTemplateDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long issuingDeptId;
    private String name;
    private String frequency;
    private Boolean aggregateEnabled;
    private Integer status;
    private String description;
    private String remark;
}
