package cn.iocoder.yudao.module.eco.dal.dataobject.report;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/** 指标填报数据。 */
@TableName("eco_report_data")
@KeySequence("eco_report_data_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoReportDataDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long taskId;
    private Long taskFieldId;
    private String value;
    private String forecastValue;
    private String note;
    private Long filledBy;
    private LocalDateTime filledAt;
}
