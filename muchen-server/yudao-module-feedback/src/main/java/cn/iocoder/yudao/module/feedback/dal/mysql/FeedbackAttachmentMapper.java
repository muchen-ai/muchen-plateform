package cn.iocoder.yudao.module.feedback.dal.mysql;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.module.feedback.dal.dataobject.FeedbackAttachmentDO;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import org.apache.ibatis.annotations.Delete;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Mapper
public interface FeedbackAttachmentMapper extends BaseMapperX<FeedbackAttachmentDO> {

    default List<Long> selectIds(Long ticketId) {
        return selectList(Wrappers.<FeedbackAttachmentDO>lambdaQuery()
                .select(FeedbackAttachmentDO::getId)
                .eq(FeedbackAttachmentDO::getTicketId, ticketId)
                .orderByAsc(FeedbackAttachmentDO::getId))
                .stream().map(FeedbackAttachmentDO::getId).collect(Collectors.toList());
    }

    // 物理清除过期草稿，释放图片存储。已提交的附件不参与清理。
    @Delete("DELETE FROM feedback_attachment WHERE ticket_id IS NULL AND create_time < #{before}")
    int deleteExpired(@Param("before") LocalDateTime before);
}
