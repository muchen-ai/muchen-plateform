package cn.iocoder.yudao.module.eco.service.report;

import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakePreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportIntakeReqVO;

/** 受控的 API/JSON 文件填报数据接入。 */
public interface EcoReportIntakeService {

    EcoReportIntakePreviewRespVO preview(Long userId, EcoReportIntakeReqVO reqVO);

    void confirm(Long userId, EcoReportIntakeReqVO reqVO);
}
