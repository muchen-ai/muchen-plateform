package cn.iocoder.yudao.module.eco.dal.mysql.indicator;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import org.apache.ibatis.annotations.Mapper;

/** 指标 Mapper。 */
@Mapper
public interface EcoIndicatorMapper extends BaseMapperX<EcoIndicatorDO> {

    default PageResult<EcoIndicatorDO> selectPage(EcoIndicatorPageReqVO reqVO) {
        return selectPage(reqVO, new LambdaQueryWrapperX<EcoIndicatorDO>()
                .likeIfPresent(EcoIndicatorDO::getName, reqVO.getName())
                .likeIfPresent(EcoIndicatorDO::getCode, reqVO.getCode())
                .eqIfPresent(EcoIndicatorDO::getDeptId, reqVO.getDeptId())
                .eqIfPresent(EcoIndicatorDO::getStatus, reqVO.getStatus())
                .orderByAsc(EcoIndicatorDO::getSort)
                .orderByAsc(EcoIndicatorDO::getId));
    }

    default EcoIndicatorDO selectByCode(String code) {
        return selectOne(EcoIndicatorDO::getCode, code);
    }

    default Long selectCountByParentId(Long parentId) {
        return selectCount(new LambdaQueryWrapperX<EcoIndicatorDO>()
                .eq(EcoIndicatorDO::getParentId, parentId));
    }
}
