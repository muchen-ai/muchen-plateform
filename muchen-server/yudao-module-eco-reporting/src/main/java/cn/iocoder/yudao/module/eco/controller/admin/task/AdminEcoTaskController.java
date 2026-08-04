package cn.iocoder.yudao.module.eco.controller.admin.task;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskFieldRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskReturnReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;
import cn.iocoder.yudao.module.eco.service.task.EcoTaskService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.Resource;
import javax.validation.Valid;
import java.util.List;

import static cn.iocoder.yudao.framework.common.pojo.CommonResult.success;
import static cn.iocoder.yudao.framework.security.core.util.SecurityFrameworkUtils.getLoginUserId;

@Tag(name = "管理后台 - 填报任务")
@RestController
@RequestMapping("/eco/task")
@Validated
public class AdminEcoTaskController {

    @Resource
    private EcoTaskService taskService;

    @PostMapping("/create")
    @Operation(summary = "下发填报任务")
    @PreAuthorize("@ss.hasPermission('eco:task:manage')")
    public CommonResult<Long> create(@Valid @RequestBody EcoTaskSaveReqVO reqVO) {
        return success(taskService.createTask(reqVO));
    }

    @GetMapping("/get")
    @Operation(summary = "获得填报任务")
    @PreAuthorize("@ss.hasPermission('eco:task:query')")
    public CommonResult<EcoTaskRespVO> get(@RequestParam("id") Long id) {
        return success(BeanUtils.toBean(taskService.getTask(id), EcoTaskRespVO.class));
    }

    @GetMapping("/page")
    @Operation(summary = "获得填报任务分页")
    @PreAuthorize("@ss.hasPermission('eco:task:query')")
    public CommonResult<PageResult<EcoTaskRespVO>> page(@Valid EcoTaskPageReqVO reqVO) {
        PageResult<EcoTaskDO> result = taskService.getTaskPage(reqVO);
        return success(BeanUtils.toBean(result, EcoTaskRespVO.class));
    }

    @GetMapping("/fields")
    @Operation(summary = "获得任务字段")
    @PreAuthorize("@ss.hasPermission('eco:task:query')")
    public CommonResult<List<EcoTaskFieldRespVO>> fields(@RequestParam("taskId") Long taskId) {
        List<EcoTaskFieldDO> result = taskService.getTaskFields(taskId);
        return success(BeanUtils.toBean(result, EcoTaskFieldRespVO.class));
    }

    @DeleteMapping("/revoke")
    @Operation(summary = "撤销填报任务")
    @PreAuthorize("@ss.hasPermission('eco:task:manage')")
    public CommonResult<Boolean> revoke(@RequestParam("id") Long id) {
        taskService.revokeTask(id);
        return success(true);
    }

    @PostMapping("/approve")
    @Operation(summary = "审核通过填报任务")
    @PreAuthorize("@ss.hasPermission('eco:task:review')")
    public CommonResult<Boolean> approve(@RequestParam("id") Long id) {
        taskService.approveTask(id, getLoginUserId());
        return success(true);
    }

    @PostMapping("/return")
    @Operation(summary = "退回填报任务")
    @PreAuthorize("@ss.hasPermission('eco:task:review')")
    public CommonResult<Boolean> returnTask(@Valid @RequestBody EcoTaskReturnReqVO reqVO) {
        taskService.returnTask(reqVO.getId(), getLoginUserId(), reqVO.getReturnReason());
        return success(true);
    }
}
