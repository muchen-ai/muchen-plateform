package cn.iocoder.yudao.module.eco.service.attachment;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.dal.dataobject.attachment.EcoReportAttachmentDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.task.EcoTaskDO;
import cn.iocoder.yudao.module.eco.dal.mysql.attachment.EcoReportAttachmentMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.task.EcoTaskMapper;
import cn.iocoder.yudao.module.eco.service.access.EcoAccessService;
import cn.iocoder.yudao.module.infra.dal.dataobject.file.FileDO;
import cn.iocoder.yudao.module.infra.dal.mysql.file.FileMapper;
import cn.iocoder.yudao.module.infra.service.file.FileService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockMultipartFile;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class EcoReportAttachmentServiceImplTest {

    @Mock private EcoTaskMapper taskMapper;
    @Mock private EcoReportAttachmentMapper attachmentMapper;
    @Mock private FileMapper fileMapper;
    @Mock private FileService fileService;
    @Mock private EcoAccessService accessService;

    private EcoReportAttachmentServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new EcoReportAttachmentServiceImpl();
        TestField.set(service, "taskMapper", taskMapper);
        TestField.set(service, "attachmentMapper", attachmentMapper);
        TestField.set(service, "fileMapper", fileMapper);
        TestField.set(service, "fileService", fileService);
        TestField.set(service, "accessService", accessService);
    }

    @Test
    void uploadRejectsUnsupportedType() {
        when(taskMapper.selectById(1L)).thenReturn(task());
        MockMultipartFile file = new MockMultipartFile("file", "payload.exe", "application/octet-stream", "x".getBytes());

        assertThrows(ServiceException.class, () -> service.upload(7L, 1L, file));
    }

    @Test
    void uploadStoresFileAndAttachment() throws Exception {
        when(taskMapper.selectById(1L)).thenReturn(task());
        doNothing().when(accessService).requireTaskWritable(eq(7L), any());
        when(fileService.createFile(any(byte[].class), eq("report.xlsx"), eq("eco/report/1"), eq("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")))
                .thenReturn("https://files.example/report.xlsx");
        when(fileMapper.selectOne(any())).thenReturn(new FileDO().setId(22L).setSize(10L));
        when(attachmentMapper.insert(any(EcoReportAttachmentDO.class))).thenAnswer(invocation -> {
            invocation.getArgument(0, EcoReportAttachmentDO.class).setId(33L);
            return 1;
        });

        Long id = service.upload(7L, 1L, new MockMultipartFile("file", "report.xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "1234567890".getBytes()));

        assertEquals(33L, id);
        verify(attachmentMapper).insert(any(EcoReportAttachmentDO.class));
    }

    @Test
    void deleteRequiresAttachmentOwnerAccess() throws Exception {
        when(taskMapper.selectById(1L)).thenReturn(task());
        when(attachmentMapper.selectById(22L)).thenReturn(new EcoReportAttachmentDO().setId(22L).setTaskId(1L).setFileId(30L));
        doNothing().when(accessService).requireTaskWritable(eq(7L), any());

        service.delete(7L, 22L);

        verify(fileService).deleteFile(30L);
        verify(attachmentMapper).deleteById(22L);
    }

    private EcoTaskDO task() {
        return new EcoTaskDO().setId(1L).setDeptId(9L).setStatus(10);
    }

    private static final class TestField {
        static void set(Object target, String name, Object value) {
            try {
                java.lang.reflect.Field field = target.getClass().getDeclaredField(name);
                field.setAccessible(true);
                field.set(target, value);
            } catch (ReflectiveOperationException ex) {
                throw new AssertionError(ex);
            }
        }
    }
}
