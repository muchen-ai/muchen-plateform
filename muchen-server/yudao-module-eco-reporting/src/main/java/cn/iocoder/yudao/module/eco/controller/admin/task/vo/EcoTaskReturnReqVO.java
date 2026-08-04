package cn.iocoder.yudao.module.eco.controller.admin.task.vo;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
import lombok.experimental.Accessors;

import javax.validation.constraints.NotBlank;
import javax.validation.constraints.NotNull;
import javax.validation.constraints.Size;

@Schema(description = "管理后台 - 填报任务退回 Request VO")
@Data
@Accessors(chain = true)
public class EcoTaskReturnReqVO {

    @NotNull(message = "任务不能为空")
    private Long id;

    @NotBlank(message = "退回原因不能为空")
    @Size(max = 500, message = "退回原因不能超过 500 个字符")
    private String returnReason;
}
