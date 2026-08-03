package cn.iocoder.yudao.module.eco.controller.admin.mobile;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileAlertPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileAlertRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileBriefRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileDepartmentRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileIndicatorRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileOverviewRespVO;
import cn.iocoder.yudao.module.eco.service.mobile.EcoMobileService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.validation.Valid;
import java.util.List;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

@Tag(name = "移动端 - 区域指标")
@RestController
@RequestMapping("/eco/mobile")
@Validated
public class AdminEcoMobileController {

    @Resource
    private EcoMobileService mobileService;

    @GetMapping("/overview")
    @Operation(summary = "获得区域指标总览")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<EcoMobileOverviewRespVO> overview(@RequestParam("periodValue") String periodValue) {
        return success(mobileService.getOverview(getLoginUserId(), periodValue));
    }

    @GetMapping("/indicator/page")
    @Operation(summary = "获得移动端指标分页")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<PageResult<EcoMobileIndicatorRespVO>> indicatorPage(
            @Valid EcoMobileIndicatorPageReqVO reqVO) {
        return success(mobileService.getIndicatorPage(getLoginUserId(), reqVO));
    }

    @GetMapping("/indicator/get")
    @Operation(summary = "获得移动端指标详情")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<EcoMobileIndicatorRespVO> indicator(@RequestParam("code") String code,
                                                             @RequestParam(value = "periodValue", required = false) String periodValue) {
        return success(mobileService.getIndicator(getLoginUserId(), code, periodValue));
    }

    @GetMapping("/alert/page")
    @Operation(summary = "获得移动端风险预警")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<PageResult<EcoMobileAlertRespVO>> alertPage(@Valid EcoMobileAlertPageReqVO reqVO) {
        return success(mobileService.getAlertPage(getLoginUserId(), reqVO));
    }

    @GetMapping("/alert/get")
    @Operation(summary = "获得移动端风险预警详情")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<EcoMobileAlertRespVO> alert(@RequestParam("id") Long id,
                                                     @RequestParam("periodValue") String periodValue) {
        return success(mobileService.getAlert(getLoginUserId(), id, periodValue));
    }

    @GetMapping("/department/list")
    @Operation(summary = "获得移动端部门专题")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<List<EcoMobileDepartmentRespVO>> departmentList(
            @RequestParam("periodValue") String periodValue) {
        return success(mobileService.getDepartmentList(getLoginUserId(), periodValue));
    }

    @GetMapping("/department/get")
    @Operation(summary = "获得移动端部门专题详情")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<EcoMobileDepartmentRespVO> department(@RequestParam("id") Long id,
                                                               @RequestParam("periodValue") String periodValue) {
        return success(mobileService.getDepartment(getLoginUserId(), id, periodValue));
    }

    @GetMapping("/brief")
    @Operation(summary = "获得规则化数据简报")
    @PreAuthorize("@ss.hasPermission('eco:mobile:query')")
    public CommonResult<EcoMobileBriefRespVO> brief(@RequestParam("periodValue") String periodValue) {
        return success(mobileService.getBrief(getLoginUserId(), periodValue));
    }
}
