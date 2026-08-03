package cn.iocoder.yudao.module.eco.dal.mysql.report;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/** 填报数据 Mapper。 */
@Mapper
public interface EcoReportDataMapper extends BaseMapperX<EcoReportDataDO> {

    default EcoReportDataDO selectByTaskAndField(Long taskId, Long taskFieldId) {
        return selectOne(new LambdaQueryWrapperX<EcoReportDataDO>()
                .eq(EcoReportDataDO::getTaskId, taskId).eq(EcoReportDataDO::getTaskFieldId, taskFieldId));
    }

    default List<EcoReportDataDO> selectListByTaskId(Long taskId) {
        return selectList(new LambdaQueryWrapperX<EcoReportDataDO>()
                .eq(EcoReportDataDO::getTaskId, taskId).orderByAsc(EcoReportDataDO::getTaskFieldId));
    }
}
