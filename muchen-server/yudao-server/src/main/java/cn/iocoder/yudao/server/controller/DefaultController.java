package cn.iocoder.yudao.server.controller;

import cn.iocoder.yudao.framework.common.pojo.CommonResult;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.annotation.security.PermitAll;

/**
 * 默认 Controller。
 */
@RestController
public class DefaultController {

    @RequestMapping(value = { "/" })
    @PermitAll
    public CommonResult<String> index() {
        return CommonResult.success("muchen-server");
    }

}
