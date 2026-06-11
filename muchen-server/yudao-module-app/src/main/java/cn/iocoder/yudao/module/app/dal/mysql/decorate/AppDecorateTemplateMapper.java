package cn.iocoder.yudao.module.app.dal.mysql.decorate;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.module.app.dal.dataobject.decorate.AppDecorateTemplateDO;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface AppDecorateTemplateMapper extends BaseMapperX<AppDecorateTemplateDO> {

    default AppDecorateTemplateDO selectUsed() {
        return selectOne(AppDecorateTemplateDO::getUsed, true);
    }

}
