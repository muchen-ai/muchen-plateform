package cn.iocoder.yudao.module.eco.dal.dataobject.task;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.math.BigDecimal;

/** 填报任务中的指标快照。 */
@TableName("eco_task_field")
@KeySequence("eco_task_field_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoTaskFieldDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long taskId;
    private String indicatorName;
    private String indicatorCode;
    private String unit;
    private String dataType;
    private Long indicatorDeptId;
    private BigDecimal minValue;
    private BigDecimal maxValue;
    private String dataSource;
    private Integer sort;
    private Boolean required;
}
