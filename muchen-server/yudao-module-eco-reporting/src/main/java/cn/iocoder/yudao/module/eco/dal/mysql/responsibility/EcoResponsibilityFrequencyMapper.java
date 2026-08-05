package cn.iocoder.yudao.module.eco.dal.mysql.responsibility;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanPageReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityFrequencyDO;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/** 责任项周期采集规则 Mapper。 */
@Mapper
public interface EcoResponsibilityFrequencyMapper extends BaseMapperX<EcoResponsibilityFrequencyDO> {

    default EcoResponsibilityFrequencyDO selectByIdentity(Long responsibilityId, String frequency) {
        return selectOne(new LambdaQueryWrapperX<EcoResponsibilityFrequencyDO>()
                .eq(EcoResponsibilityFrequencyDO::getResponsibilityId, responsibilityId)
                .eq(EcoResponsibilityFrequencyDO::getFrequency, frequency));
    }

    default List<EcoResponsibilityFrequencyDO> selectListByFrequency(String frequency) {
        return selectList(new LambdaQueryWrapperX<EcoResponsibilityFrequencyDO>()
                .eq(EcoResponsibilityFrequencyDO::getFrequency, frequency)
                .eq(EcoResponsibilityFrequencyDO::getStatus, 0)
                .eq(EcoResponsibilityFrequencyDO::getAutoGenerate, true)
                .orderByAsc(EcoResponsibilityFrequencyDO::getId));
    }

    default PageResult<EcoResponsibilityFrequencyDO> selectPage(EcoCollectionPlanPageReqVO reqVO) {
        return selectPage(reqVO, new LambdaQueryWrapperX<EcoResponsibilityFrequencyDO>()
                .eqIfPresent(EcoResponsibilityFrequencyDO::getFrequency, reqVO.getFrequency())
                .eqIfPresent(EcoResponsibilityFrequencyDO::getStatus, reqVO.getStatus())
                .orderByAsc(EcoResponsibilityFrequencyDO::getId));
    }
}
