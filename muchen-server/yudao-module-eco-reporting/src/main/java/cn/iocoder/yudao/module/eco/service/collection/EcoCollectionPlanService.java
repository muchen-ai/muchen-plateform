package cn.iocoder.yudao.module.eco.service.collection;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoCollectionPlanSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.collection.vo.EcoTaskGenerateReqVO;

/** 采集计划与周期任务生成。 */
public interface EcoCollectionPlanService {

    Long savePlan(EcoCollectionPlanSaveReqVO reqVO);

    PageResult<EcoCollectionPlanRespVO> getPlanPage(EcoCollectionPlanPageReqVO reqVO);

    EcoTaskGenerateResult generateTasks(EcoTaskGenerateReqVO reqVO);
}
