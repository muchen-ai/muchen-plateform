package cn.iocoder.yudao.module.eco.dal.mysql.attachment;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/** 填报附件 Mapper。 */
@Mapper
public interface EcoReportAttachmentMapper extends BaseMapperX<EcoReportAttachmentDO> {

    default List<EcoReportAttachmentDO> selectListByTaskId(Long taskId) {
        return selectList(new LambdaQueryWrapperX<EcoReportAttachmentDO>()
                .eq(EcoReportAttachmentDO::getTaskId, taskId)
                .orderByDesc(EcoReportAttachmentDO::getId));
    }
}
