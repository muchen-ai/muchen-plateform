package cn.iocoder.yudao.module.eco.service.task;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskFieldDO;

import java.util.List;

/** 填报任务业务。 */
public interface EcoTaskService {

    Long createTask(EcoTaskSaveReqVO reqVO);

    EcoTaskDO getTask(Long id);

    PageResult<EcoTaskDO> getTaskPage(EcoTaskPageReqVO reqVO);

    List<EcoTaskFieldDO> getTaskFields(Long taskId);

    void revokeTask(Long id);

    void approveTask(Long id, Long reviewerId);

    void returnTask(Long id, Long reviewerId, String returnReason);
}
