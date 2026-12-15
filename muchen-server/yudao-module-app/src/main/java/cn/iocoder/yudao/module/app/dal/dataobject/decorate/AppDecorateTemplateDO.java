package cn.iocoder.yudao.module.app.dal.dataobject.decorate;

import cn.iocoder.yudao.framework.mybatis.core.dataobject.BaseDO;
import cn.iocoder.yudao.framework.tenant.core.aop.TenantIgnore;
import com.baomidou.mybatisplus.annotation.KeySequence;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.ToString;

@TableName("app_decorate_template")
@KeySequence("app_decorate_template_seq")
@TenantIgnore
@Data
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class AppDecorateTemplateDO extends BaseDO {

    @TableId
    private Long id;

    private Integer version;

    private String previousSnapshot;

    private String name;

    private Boolean used;

    private String property;

    private String home;

    @TableField("user_page")
    private String userPage;

}
