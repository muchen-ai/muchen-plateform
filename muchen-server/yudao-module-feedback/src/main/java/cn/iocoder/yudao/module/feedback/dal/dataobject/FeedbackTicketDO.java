package cn.iocoder.yudao.module.feedback.dal.dataobject;

import cn.iocoder.yudao.framework.tenant.core.db.TenantBaseDO;
import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;

@TableName("feedback_ticket")
@Data
@EqualsAndHashCode(callSuper = true)
public class FeedbackTicketDO extends TenantBaseDO {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long memberId;
    private String requestId;
    private String content;
    private Integer status;
    private String reply;
}
