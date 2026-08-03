package cn.iocoder.yudao.module.eco.service.mobile;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileBriefRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileAlertPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileAlertRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileDepartmentRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileIndicatorRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileOverviewRespVO;

import java.util.List;

public interface EcoMobileService {

    EcoMobileOverviewRespVO getOverview(Long userId, String periodValue);

    PageResult<EcoMobileIndicatorRespVO> getIndicatorPage(Long userId, EcoMobileIndicatorPageReqVO reqVO);

    EcoMobileIndicatorRespVO getIndicator(Long userId, String code, String periodValue);

    List<EcoMobileDepartmentRespVO> getDepartmentList(Long userId, String periodValue);

    EcoMobileDepartmentRespVO getDepartment(Long userId, Long deptId, String periodValue);

    EcoMobileBriefRespVO getBrief(Long userId, String periodValue);

    PageResult<EcoMobileAlertRespVO> getAlertPage(Long userId, EcoMobileAlertPageReqVO reqVO);

    EcoMobileAlertRespVO getAlert(Long userId, Long id, String periodValue);
}
