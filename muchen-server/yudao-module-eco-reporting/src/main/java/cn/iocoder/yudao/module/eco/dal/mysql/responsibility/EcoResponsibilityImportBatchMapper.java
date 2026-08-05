package cn.iocoder.yudao.module.eco.dal.mysql.responsibility;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityImportBatchDO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface EcoResponsibilityImportBatchMapper extends BaseMapperX<EcoResponsibilityImportBatchDO> {

    default EcoResponsibilityImportBatchDO selectBySha256(String sha256) {
        return selectOne(EcoResponsibilityImportBatchDO::getFileSha256, sha256);
    }
}
