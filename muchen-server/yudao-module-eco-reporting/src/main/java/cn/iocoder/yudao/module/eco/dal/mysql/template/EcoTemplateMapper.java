package cn.iocoder.yudao.module.eco.dal.mysql.template;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplatePageReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import org.apache.ibatis.annotations.Mapper;

/** 报表模板 Mapper。 */
@Mapper
public interface EcoTemplateMapper extends BaseMapperX<EcoTemplateDO> {

    default PageResult<EcoTemplateDO> selectPage(EcoTemplatePageReqVO reqVO) {
        return selectPage(reqVO, new LambdaQueryWrapperX<EcoTemplateDO>()
                .likeIfPresent(EcoTemplateDO::getName, reqVO.getName())
                .eqIfPresent(EcoTemplateDO::getFrequency, reqVO.getFrequency())
                .eqIfPresent(EcoTemplateDO::getIssuingDeptId, reqVO.getIssuingDeptId())
                .eqIfPresent(EcoTemplateDO::getStatus, reqVO.getStatus())
                .orderByDesc(EcoTemplateDO::getId));
    }

    default EcoTemplateDO selectByIdentity(Long issuingDeptId, String name, String frequency) {
        return selectOne(new LambdaQueryWrapperX<EcoTemplateDO>()
                .eq(EcoTemplateDO::getIssuingDeptId, issuingDeptId)
                .eq(EcoTemplateDO::getName, name)
                .eq(EcoTemplateDO::getFrequency, frequency));
    }
}
