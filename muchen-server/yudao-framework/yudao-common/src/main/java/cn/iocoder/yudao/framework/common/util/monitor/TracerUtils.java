package cn.iocoder.yudao.framework.common.util.monitor;

import org.apache.skywalking.apm.toolkit.trace.TraceContext;
import org.slf4j.MDC;

/**
 * 链路追踪工具类
 *
 * 考虑到每个 starter 都需要用到该工具类，所以放到 common 模块下的 util 包下
 *
 * @author 芋道源码
 */
public class TracerUtils {

    /**
     * 私有化构造方法
     */
    private TracerUtils() {
    }

    /**
     * 优先沿用 SkyWalking 链路，无探针时使用当前请求的编号。
     *
     * @return 链路追踪编号
     */
    public static String getTraceId() {
        String traceId = TraceContext.traceId();
        if (traceId == null || traceId.isEmpty() || "N/A".equals(traceId) || "Ignored_Trace".equals(traceId)) {
            return MDC.get("traceId");
        }
        return traceId;
    }

}
