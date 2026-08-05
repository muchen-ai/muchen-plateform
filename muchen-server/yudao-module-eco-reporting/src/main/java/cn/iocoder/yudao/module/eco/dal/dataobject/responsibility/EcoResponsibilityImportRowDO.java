package cn.iocoder.yudao.module.eco.dal.dataobject.responsibility;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

@TableName("eco_import_row")
@KeySequence("eco_import_row_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoResponsibilityImportRowDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long batchId;
    private Integer rowNumber;
    private String rawJson;
    private String normalizedJson;
    private String rowStatus;
    private String errorMessage;
    private Long topicId;
    private Long deptId;
    private Long responsibilityId;
}
