package cn.iocoder.yudao.module.eco.dal.dataobject.responsibility;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

@TableName("eco_import_batch")
@KeySequence("eco_import_batch_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoResponsibilityImportBatchDO extends TenantBaseDO {

    @TableId
    private Long id;
    private String fileName;
    private String fileSha256;
    private String status;
    private Integer totalCount;
    private Integer validCount;
    private Integer errorCount;
    private String resultJson;
}
