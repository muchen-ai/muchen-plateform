package cn.iocoder.yudao.module.eco.dal.mysql.task;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/** 填报任务字段 Mapper。 */
@Mapper
public interface EcoTaskFieldMapper extends BaseMapperX<EcoTaskFieldDO> {

    default List<EcoTaskFieldDO> selectListByTaskId(Long taskId) {
        return selectList(new LambdaQueryWrapperX<EcoTaskFieldDO>()
                .eq(EcoTaskFieldDO::getTaskId, taskId).orderByAsc(EcoTaskFieldDO::getSort)
                .orderByAsc(EcoTaskFieldDO::getId));
    }
}
