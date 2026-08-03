package cn.iocoder.yudao.module.eco.dal.dataobject.task;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/** 区域指标填报任务。 */
@TableName("eco_report_task")
@KeySequence("eco_report_task_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoTaskDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long templateId;
    private Long deptId;
    private String frequency;
    private String periodValue;
    private Integer status;
    private LocalDateTime deadline;
    private LocalDateTime submittedAt;
    private Long submittedBy;
    private LocalDateTime acceptedAt;
    private Long acceptedBy;
    private String description;
    private String reporterNote;
    private String returnReason;
    private String reporterName;
    private String auditorName;
}
