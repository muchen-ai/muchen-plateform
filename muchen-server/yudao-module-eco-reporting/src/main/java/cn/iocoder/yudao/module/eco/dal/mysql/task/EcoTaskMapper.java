package cn.iocoder.yudao.module.eco.dal.mysql.task;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.framework.mybatis.core.query.LambdaQueryWrapperX;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskPageReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import org.apache.ibatis.annotations.Mapper;

/** 填报任务 Mapper。 */
@Mapper
public interface EcoTaskMapper extends BaseMapperX<EcoTaskDO> {

    default java.util.List<EcoTaskDO> selectListByTemplateAndPeriod(Long templateId, String periodValue) {
        return selectList(new LambdaQueryWrapperX<EcoTaskDO>()
                .eq(EcoTaskDO::getTemplateId, templateId)
                .eq(EcoTaskDO::getPeriodValue, periodValue)
                .orderByAsc(EcoTaskDO::getDeptId)
                .orderByAsc(EcoTaskDO::getId));
    }

    default java.util.List<EcoTaskDO> selectListByPeriod(String periodValue, Long deptId) {
        return selectList(new LambdaQueryWrapperX<EcoTaskDO>()
                .eq(EcoTaskDO::getPeriodValue, periodValue)
                .eqIfPresent(EcoTaskDO::getDeptId, deptId)
                .orderByAsc(EcoTaskDO::getDeptId)
                .orderByAsc(EcoTaskDO::getId));
    }

    default EcoTaskDO selectByIdentity(Long templateId, Long deptId, String periodValue) {
        return selectOne(new LambdaQueryWrapperX<EcoTaskDO>()
                .eq(EcoTaskDO::getTemplateId, templateId)
                .eq(EcoTaskDO::getDeptId, deptId)
                .eq(EcoTaskDO::getPeriodValue, periodValue));
    }

    default PageResult<EcoTaskDO> selectPage(EcoTaskPageReqVO reqVO) {
        return selectPage(reqVO, new LambdaQueryWrapperX<EcoTaskDO>()
                .eqIfPresent(EcoTaskDO::getTemplateId, reqVO.getTemplateId())
                .eqIfPresent(EcoTaskDO::getDeptId, reqVO.getDeptId())
                .eqIfPresent(EcoTaskDO::getFrequency, reqVO.getFrequency())
                .eqIfPresent(EcoTaskDO::getPeriodValue, reqVO.getPeriodValue())
                .eqIfPresent(EcoTaskDO::getStatus, reqVO.getStatus())
                .orderByDesc(EcoTaskDO::getDeadline).orderByDesc(EcoTaskDO::getId));
    }
}
