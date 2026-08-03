package cn.iocoder.yudao.module.eco.dal.dataobject.summary;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** 区域指标汇总结果。 */
@TableName("eco_summary_result")
@KeySequence("eco_summary_result_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoSummaryResultDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long templateId;
    private String frequency;
    private String periodValue;
    private String indicatorCode;
    private String indicatorName;
    private String unit;
    private String aggregateRule;
    private BigDecimal value;
    private Integer filledCount;
    private Integer totalCount;
    private String missingDepts;
    private LocalDateTime computedAt;
    private Long computedBy;
}
