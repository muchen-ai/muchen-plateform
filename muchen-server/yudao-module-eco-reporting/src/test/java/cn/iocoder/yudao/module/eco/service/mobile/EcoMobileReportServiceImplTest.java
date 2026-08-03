package cn.iocoder.yudao.module.eco.service.mobile;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.mobile.vo.EcoMobileTaskPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.task.vo.EcoTaskPageReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.eco.service.attachment.EcoReportAttachmentService;
import cn.iocoder.yudao.module.eco.service.report.EcoReportService;
import cn.iocoder.yudao.module.eco.service.task.EcoTaskService;
import cn.iocoder.yudao.module.system.api.user.AdminUserApi;
import cn.iocoder.yudao.module.system.api.user.dto.AdminUserRespDTO;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Collections;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoMobileReportServiceImplTest {

    @Mock
    private EcoTaskMapper taskMapper;
    @Mock
    private EcoTaskService taskService;
    @Mock
    private EcoReportService reportService;
    @Mock
    private EcoReportAttachmentService attachmentService;
    @Mock
    private EcoAccessService accessService;
    @Mock
    private AdminUserApi adminUserApi;
    @InjectMocks
    private EcoMobileReportServiceImpl reportMobileService;

    @Test
    void reporterTaskPageCannotChooseAnotherDepartment() {
        long userId = 8L;
        when(accessService.isSystemAdmin(userId)).thenReturn(false);
        AdminUserRespDTO reporter = new AdminUserRespDTO();
        reporter.setId(userId);
        reporter.setDeptId(12L);
        reporter.setStatus(0);
        when(adminUserApi.getUser(userId)).thenReturn(reporter);
        when(taskService.getTaskPage(any(EcoTaskPageReqVO.class)))
                .thenReturn(new PageResult<>(Collections.singletonList(new EcoTaskDO()), 1L));

        EcoMobileTaskPageReqVO request = new EcoMobileTaskPageReqVO();
        request.setPageNo(1);
        request.setPageSize(10);
        reportMobileService.getMyTaskPage(userId, request);

        ArgumentCaptor<EcoTaskPageReqVO> captor = ArgumentCaptor.forClass(EcoTaskPageReqVO.class);
        verify(taskService).getTaskPage(captor.capture());
        assertEquals(12L, captor.getValue().getDeptId());
    }
}
