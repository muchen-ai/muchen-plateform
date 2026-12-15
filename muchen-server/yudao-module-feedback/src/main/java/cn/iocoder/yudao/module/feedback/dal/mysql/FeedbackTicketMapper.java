package cn.iocoder.yudao.module.feedback.dal.mysql;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackPageReqVO;
import cn.iocoder.yudao.module.feedback.dal.dataobject.FeedbackTicketDO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface FeedbackTicketMapper extends BaseMapperX<FeedbackTicketDO> {

    default PageResult<FeedbackTicketDO> selectPage(Long memberId, FeedbackPageReqVO params) {
        return selectPage(params, new LambdaQueryWrapperX<FeedbackTicketDO>()
                .eqIfPresent(FeedbackTicketDO::getMemberId, memberId)
                .eqIfPresent(FeedbackTicketDO::getStatus, params.getStatus())
                .orderByDesc(FeedbackTicketDO::getId));
    }
}
