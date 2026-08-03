package cn.iocoder.yudao.module.eco.dal.mysql.summary;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.summary.EcoSummaryResultDO;
import org.apache.ibatis.annotations.Mapper;

import java.util.List;

/** 区域指标汇总结果 Mapper。 */
@Mapper
public interface EcoSummaryResultMapper extends BaseMapperX<EcoSummaryResultDO> {

    default List<EcoSummaryResultDO> selectListByTemplateAndPeriod(Long templateId, String periodValue) {
        return selectList(new LambdaQueryWrapperX<EcoSummaryResultDO>()
                .eq(EcoSummaryResultDO::getTemplateId, templateId)
                .eq(EcoSummaryResultDO::getPeriodValue, periodValue)
                .orderByAsc(EcoSummaryResultDO::getIndicatorCode));
    }

    default int deleteByTemplateAndPeriod(Long templateId, String periodValue) {
        return delete(new LambdaQueryWrapperX<EcoSummaryResultDO>()
                .eq(EcoSummaryResultDO::getTemplateId, templateId)
                .eq(EcoSummaryResultDO::getPeriodValue, periodValue));
    }
}
