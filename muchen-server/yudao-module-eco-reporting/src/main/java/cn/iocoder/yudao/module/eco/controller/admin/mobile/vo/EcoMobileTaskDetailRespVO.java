package cn.iocoder.yudao.module.eco.controller.admin.mobile.vo;

import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportAttachmentRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.report.vo.EcoReportRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskFieldRespVO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;

import java.util.ArrayList;
import java.util.List;

@Schema(description = "移动端 - 填报任务详情 Response VO")
@Data
public class EcoMobileTaskDetailRespVO {

    private EcoMobileTaskRespVO task;
    private List<EcoTaskFieldRespVO> fields = new ArrayList<>();
    private List<EcoReportRespVO> reports = new ArrayList<>();
    private List<EcoReportAttachmentRespVO> attachments = new ArrayList<>();
}
