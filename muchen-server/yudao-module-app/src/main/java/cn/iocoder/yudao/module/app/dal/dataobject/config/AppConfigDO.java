package cn.iocoder.yudao.module.app.dal.dataobject.config;

import cn.iocoder.yudao.framework.mybatis.core.dataobject.BaseDO;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@cn.iocoder.yudao.framework.tenant.core.aop.TenantIgnore
@TableName("app_config")
@KeySequence("app_config_seq")
@Data
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class AppConfigDO extends BaseDO {

    @TableId
    private Long id;

    private String name;

    private String logo;

    private String version;

    private Long tenantId;

    private String cdnUrl;

    private String share;

    private String theme;

    private String agreements;

}
