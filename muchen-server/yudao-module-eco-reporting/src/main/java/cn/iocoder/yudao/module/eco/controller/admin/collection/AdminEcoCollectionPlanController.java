package cn.iocoder.yudao.module.eco.controller.admin.collection;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoTaskGenerateReqVO;
import cn.iocoder.yudao.module.eco.service.collection.EcoCollectionPlanService;
import cn.iocoder.yudao.module.eco.service.collection.EcoTaskGenerateResult;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.validation.Valid;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;

@Tag(name = "管理后台 - 指标采集计划")
@RestController
@RequestMapping("/eco/collection-plan")
@Validated
public class AdminEcoCollectionPlanController {

    @Resource
    private EcoCollectionPlanService collectionPlanService;

    @GetMapping("/page")
    @Operation(summary = "获得采集计划分页")
    @PreAuthorize("@ss.hasPermission('eco:collection-plan:query')")
    public CommonResult<PageResult<EcoCollectionPlanRespVO>> page(@Valid EcoCollectionPlanPageReqVO reqVO) {
        return success(collectionPlanService.getPlanPage(reqVO));
    }

    @PostMapping("/save")
    @Operation(summary = "保存采集计划")
    @PreAuthorize("@ss.hasPermission('eco:collection-plan:manage')")
    public CommonResult<Long> save(@Valid @RequestBody EcoCollectionPlanSaveReqVO reqVO) {
        return success(collectionPlanService.savePlan(reqVO));
    }

    @PostMapping("/generate")
    @Operation(summary = "按采集计划生成填报任务")
    @PreAuthorize("@ss.hasPermission('eco:collection-plan:generate')")
    public CommonResult<EcoTaskGenerateResult> generate(@Valid @RequestBody EcoTaskGenerateReqVO reqVO) {
        return success(collectionPlanService.generateTasks(reqVO));
    }
}
