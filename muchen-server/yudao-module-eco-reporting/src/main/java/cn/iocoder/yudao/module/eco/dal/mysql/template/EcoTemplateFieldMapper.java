package cn.iocoder.yudao.module.eco.dal.mysql.template;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/** 报表模板字段 Mapper。 */
@Mapper
public interface EcoTemplateFieldMapper extends BaseMapperX<EcoTemplateFieldDO> {

    default List<EcoTemplateFieldDO> selectListByTemplateId(Long templateId) {
        return selectList(new LambdaQueryWrapperX<EcoTemplateFieldDO>()
                .eq(EcoTemplateFieldDO::getTemplateId, templateId)
                .orderByAsc(EcoTemplateFieldDO::getSort)
                .orderByAsc(EcoTemplateFieldDO::getId));
    }

    default EcoTemplateFieldDO selectByTemplateAndIndicator(Long templateId, Long indicatorId) {
        return selectOne(new LambdaQueryWrapperX<EcoTemplateFieldDO>()
                .eq(EcoTemplateFieldDO::getTemplateId, templateId)
                .eq(EcoTemplateFieldDO::getIndicatorId, indicatorId));
    }

    default Long selectCountByTemplateId(Long templateId) {
        return selectCount(new LambdaQueryWrapperX<EcoTemplateFieldDO>()
                .eq(EcoTemplateFieldDO::getTemplateId, templateId));
    }
}
