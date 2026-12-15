package cn.iocoder.yudao.module.app.controller.admin.decorate.vo;

import lombok.Data;

import javax.validation.constraints.NotNull;

@Data
public class TemplateRevision {

    @NotNull
    private Long id;

    @NotNull
    private Integer version;

}
