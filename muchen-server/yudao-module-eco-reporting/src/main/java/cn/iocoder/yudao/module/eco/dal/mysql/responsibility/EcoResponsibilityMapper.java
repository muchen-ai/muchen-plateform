package cn.iocoder.yudao.module.eco.dal.mysql.responsibility;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.pojo.PageParam;
import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityDO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface EcoResponsibilityMapper extends BaseMapperX<EcoResponsibilityDO> {

    default EcoResponsibilityDO selectByUniqueKey(Long topicId, Long deptId,
                                                   String primaryIndicatorName, String secondaryIndicatorName) {
        LambdaQueryWrapperX<EcoResponsibilityDO> wrapper = new LambdaQueryWrapperX<EcoResponsibilityDO>()
                .eq(EcoResponsibilityDO::getTopicId, topicId)
                .eq(EcoResponsibilityDO::getDeptId, deptId)
                .eq(EcoResponsibilityDO::getPrimaryIndicatorName, primaryIndicatorName);
        if (secondaryIndicatorName == null) {
            wrapper.isNull(EcoResponsibilityDO::getSecondaryIndicatorName);
        } else {
            wrapper.eq(EcoResponsibilityDO::getSecondaryIndicatorName, secondaryIndicatorName);
        }
        return selectOne(wrapper);
    }

    default PageResult<EcoResponsibilityDO> selectPage(String sourceDeptName, String configStatus,
                                                       Long topicId, Long deptId, Integer pageNo, Integer pageSize) {
        LambdaQueryWrapperX<EcoResponsibilityDO> wrapper = new LambdaQueryWrapperX<EcoResponsibilityDO>()
                .likeIfPresent(EcoResponsibilityDO::getSourceDeptName, sourceDeptName)
                .eqIfPresent(EcoResponsibilityDO::getConfigStatus, configStatus)
                .eqIfPresent(EcoResponsibilityDO::getTopicId, topicId)
                .eqIfPresent(EcoResponsibilityDO::getDeptId, deptId);
        wrapper.orderByAsc(EcoResponsibilityDO::getId);
        return selectPage(new PageParam().setPageNo(pageNo).setPageSize(pageSize), wrapper);
    }
}
