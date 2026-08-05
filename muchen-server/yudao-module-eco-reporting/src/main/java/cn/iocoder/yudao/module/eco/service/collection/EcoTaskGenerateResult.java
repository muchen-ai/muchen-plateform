package cn.iocoder.yudao.module.eco.service.collection;

import lombok.Data;
import lombok.experimental.Accessors;

/** 一次按计划生成任务的结果。 */
@Data
@Accessors(chain = true)
public class EcoTaskGenerateResult {

    private int generated;
    private int skipped;
    private int departmentCount;
}
