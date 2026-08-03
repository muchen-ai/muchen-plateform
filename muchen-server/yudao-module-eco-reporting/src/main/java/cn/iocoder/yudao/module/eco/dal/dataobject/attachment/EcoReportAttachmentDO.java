package cn.iocoder.yudao.module.eco.dal.dataobject.attachment;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.experimental.Accessors;

import java.time.LocalDateTime;

/** 填报任务附件。 */
@TableName("eco_report_attachment")
@KeySequence("eco_report_attachment_seq")
@Data
@Accessors(chain = true)
@EqualsAndHashCode(callSuper = true)
public class EcoReportAttachmentDO extends TenantBaseDO {

    @TableId
    private Long id;
    private Long taskId;
    private Long fileId;
    private String fileName;
    private Long fileSize;
    private String fileType;
    private Long uploadedBy;
    private LocalDateTime uploadedAt;
}
