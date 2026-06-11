package cn.iocoder.yudao.module.app.dal.mysql.config;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.module.app.dal.dataobject.config.AppConfigDO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AppConfigMapper extends BaseMapperX<AppConfigDO> {
}
