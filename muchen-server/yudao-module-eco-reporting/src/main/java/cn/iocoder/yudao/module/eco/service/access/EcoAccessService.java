package cn.iocoder.yudao.module.eco.service.access;

/**
 * 区域指标采集平台统一访问授权服务。
 */
public interface EcoAccessService {

    /**
     * 校验用户是否可以读取指定任务。
     */
    void requireTaskReadable(Long userId, EcoTaskScope taskScope);

    /**
     * 校验用户是否可以保存、提交或修改指定任务。
     */
    void requireTaskWritable(Long userId, EcoTaskScope taskScope);

    /**
     * 判断用户是否为系统管理员。
     */
    boolean isSystemAdmin(Long userId);
}
