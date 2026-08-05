package cn.iocoder.yudao.module.eco.dal.mysql.responsibility;

import cn.iocoder.yudao.framework.mybatis.core.mapper.BaseMapperX;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoTopicDO;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface EcoTopicMapper extends BaseMapperX<EcoTopicDO> {

    default EcoTopicDO selectByCode(String code) {
        return selectOne(new LambdaQueryWrapper<EcoTopicDO>().eq(EcoTopicDO::getCode, code));
    }
}
