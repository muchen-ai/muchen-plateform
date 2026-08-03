package cn.iocoder.yudao.module.eco.service.summary;

import cn.iocoder.yudao.module.eco.dal.dataobject.summary.EcoSummaryResultDO;

import java.util.List;

/** 区域指标汇总服务。 */
public interface EcoSummaryService {

    List<EcoSummaryResultDO> getResults(Long userId, Long templateId, String periodValue);

    void recompute(Long userId, Long templateId, String periodValue);
}
