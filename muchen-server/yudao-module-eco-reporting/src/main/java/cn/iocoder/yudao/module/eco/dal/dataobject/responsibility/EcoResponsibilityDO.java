package cn.iocoder.yudao.module.eco.dal.dataobject.responsibility;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

@TableName("eco_data_responsibility")
@KeySequence("eco_data_responsibility_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoResponsibilityDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long topicId;
    @TableField(exist = false)
    private String topicName;
    private Long deptId;
    private String sourceDeptName;
    private Long primaryIndicatorId;
    private Long secondaryIndicatorId;
    private String primaryIndicatorName;
    private String secondaryIndicatorName;
    private String sourceType;
    private String updateRule;
    private String provisionMode;
    private String configStatus;
    private String leaderName;
    private String sectionOwnerName;
    private String staffName;
    private String contactPhone;
    private LocalDateTime lastReviewedAt;
}
