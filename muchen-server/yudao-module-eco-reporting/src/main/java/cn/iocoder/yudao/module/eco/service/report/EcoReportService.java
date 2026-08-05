package cn.iocoder.yudao.module.eco.service.report;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.report.EcoReportDataDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;

import java.util.List;

/** 指标填报业务。 */
public interface EcoReportService {

    void saveDraft(Long userId, EcoReportSaveReqVO reqVO);

    void submit(Long userId, Long taskId);

    List<EcoReportDataDO> getTaskReports(Long userId, Long taskId);

    /** 校验外部接入或页面填报值，保证所有写入口使用同一口径。 */
    void validateValue(EcoTaskFieldDO field, String value);
}
