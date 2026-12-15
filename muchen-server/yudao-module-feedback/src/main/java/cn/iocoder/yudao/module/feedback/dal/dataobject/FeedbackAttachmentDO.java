package cn.iocoder.yudao.module.feedback.dal.dataobject;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

@TableName("feedback_attachment")
@Data
@EqualsAndHashCode(callSuper = true)
public class FeedbackAttachmentDO extends TenantBaseDO {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long memberId;
    private Long ticketId;
    private String mediaType;
    private byte[] content;
}
