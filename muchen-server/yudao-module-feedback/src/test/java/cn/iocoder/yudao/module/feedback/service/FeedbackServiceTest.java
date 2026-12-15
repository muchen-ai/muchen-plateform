package cn.iocoder.yudao.module.feedback.service;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.framework.mybatis.core.util.MyBatisUtils;
import cn.iocoder.yudao.framework.tenant.config.TenantProperties;
import cn.iocoder.yudao.framework.tenant.core.context.TenantContextHolder;
import cn.iocoder.yudao.framework.tenant.core.db.TenantDatabaseInterceptor;
import cn.iocoder.yudao.framework.test.core.ut.BaseDbUnitTest;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackCreateReqVO;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackPageReqVO;
import cn.iocoder.yudao.module.feedback.dal.mysql.FeedbackAttachmentMapper;
import com.baomidou.mybatisplus.extension.plugins.MybatisPlusInterceptor;
import com.baomidou.mybatisplus.extension.plugins.inner.TenantLineInnerInterceptor;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Lazy;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import javax.annotation.Resource;
import javax.imageio.ImageIO;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Arrays;
import java.util.Collections;
import java.util.concurrent.*;

import static org.junit.jupiter.api.Assertions.*;

@Import({FeedbackService.class, FeedbackServiceTest.Config.class})
class FeedbackServiceTest extends BaseDbUnitTest {

    @TestConfiguration
    @EnableTransactionManagement
    static class Config {

        @Bean
        @Lazy(false)
        TenantLineInnerInterceptor tenantInterceptor(MybatisPlusInterceptor interceptor) {
            TenantLineInnerInterceptor inner = new TenantLineInnerInterceptor(
                    new TenantDatabaseInterceptor(new TenantProperties()));
            MyBatisUtils.addInterceptor(interceptor, inner, 0);
            return inner;
        }
    }

    @Resource
    private FeedbackService service;
    @Resource
    private FeedbackAttachmentMapper attachmentMapper;

    @BeforeEach
    void setTenant() {
        TenantContextHolder.setTenantId(1L);
    }

    @AfterEach
    void clearTenant() {
        TenantContextHolder.clear();
    }

    @Test
    void separatesMembersAndTenants() {
        Long first = service.create(10, request("first"));
        Long second = service.create(11, request("first"));
        assertNotEquals(first, second);
        assertEquals(2L, service.getPage(null, new FeedbackPageReqVO()).getTotal());
        assertEquals(1L, service.getPage(10L, new FeedbackPageReqVO()).getTotal());
        assertThrows(ServiceException.class, () -> service.get(11L, first));

        TenantContextHolder.setTenantId(2L);
        assertEquals(0L, service.getPage(null, new FeedbackPageReqVO()).getTotal());
        assertThrows(ServiceException.class, () -> service.get(null, first));
        assertThrows(ServiceException.class, () -> service.accept(first));
        assertNotEquals(first, service.create(10, request("first")));
    }

    @Test
    void transitionsMustMatchCurrentState() {
        Long id = service.create(10, request("first"));
        assertThrows(ServiceException.class, () -> service.reply(id, "跳过受理"));
        service.accept(id);
        assertThrows(ServiceException.class, () -> service.accept(id));
        FeedbackPageReqVO params = new FeedbackPageReqVO();
        params.setStatus(1);
        assertEquals(1L, service.getPage(null, params).getTotal());
        service.reply(id, "已处理");
        assertThrows(ServiceException.class, () -> service.reply(id, "覆盖回复"));
        assertEquals(0L, service.getPage(null, params).getTotal());
        assertEquals(2, service.get(10L, id).getStatus());
        assertEquals("已处理", service.get(10L, id).getReply());
    }

    @Test
    void retriesOnlyTheSameRequest() throws Exception {
        Long image = service.upload(10, picture());
        FeedbackCreateReqVO req = request("key", image);
        Long id = service.create(10, req);
        assertEquals(id, service.create(10, req));
        assertThrows(ServiceException.class, () -> service.create(10, request("key")));
        req.setContent("另一条反馈");
        assertThrows(ServiceException.class, () -> service.create(10, req));
        assertEquals(1L, service.getPage(null, new FeedbackPageReqVO()).getTotal());
    }

    @Test
    void concurrentSubmissionsReturnTheSameId() throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(2);
        CyclicBarrier start = new CyclicBarrier(2);
        Callable<Long> submit = () -> {
            try {
                setTenant();
                start.await(10, TimeUnit.SECONDS);
                return service.create(10, request("concurrent"));
            } finally {
                clearTenant();
            }
        };
        try {
            Future<Long> first = pool.submit(submit);
            Future<Long> second = pool.submit(submit);
            assertEquals(first.get(20, TimeUnit.SECONDS), second.get(20, TimeUnit.SECONDS));
            assertEquals(1L, service.getPage(null, new FeedbackPageReqVO()).getTotal());
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void privateImagesBindOnceAndRollbackTogether() throws Exception {
        Long mine = service.upload(10, picture());
        Long theirs = service.upload(11, picture());
        assertThrows(ServiceException.class, () -> service.getAttachment(null, mine));
        assertThrows(ServiceException.class, () -> service.getAttachment(10L, theirs));
        assertThrows(ServiceException.class, () -> service.create(10, request("first", mine, theirs)));
        assertThrows(ServiceException.class, () -> service.create(10, request("first", mine, mine)));
        assertEquals(0L, service.getPage(null, new FeedbackPageReqVO()).getTotal());

        Long id = service.create(10, request("first", mine));
        assertEquals(Collections.singletonList(mine), service.get(10L, id).getAttachmentIds());
        assertEquals("image/png", service.getAttachment(null, mine).getMediaType());
        assertThrows(ServiceException.class, () -> service.create(10, request("next", mine)));

        TenantContextHolder.setTenantId(2L);
        assertThrows(ServiceException.class, () -> service.getAttachment(null, mine));
        assertThrows(ServiceException.class, () -> service.create(11, request("other", theirs)));
    }

    @Test
    void cleanupOnlyTouchesExpiredDraftsInCurrentTenant() throws Exception {
        Long old = service.upload(10, picture());
        Long linked = service.upload(10, picture());
        service.create(10, request("first", linked));
        TenantContextHolder.setTenantId(2L);
        assertEquals(0, attachmentMapper.deleteExpired(java.time.LocalDateTime.now().plusDays(1)));
        setTenant();
        assertEquals(1, attachmentMapper.deleteExpired(java.time.LocalDateTime.now().plusDays(1)));
        assertThrows(ServiceException.class, () -> service.getAttachment(10L, old));
        assertEquals(linked, service.getAttachment(10L, linked).getId());
    }

    @Test
    void rejectsOversizedAndMislabeledImages() {
        assertThrows(ServiceException.class, () -> service.upload(10,
                new MockMultipartFile("file", "x.png", "image/png", new byte[]{1, 2, 3})));
        assertThrows(ServiceException.class, () -> service.upload(10,
                new MockMultipartFile("file", new byte[2 * 1024 * 1024 + 1])));
    }

    private FeedbackCreateReqVO request(String key, Long... images) {
        FeedbackCreateReqVO req = new FeedbackCreateReqVO();
        req.setContent("请增加夜间模式");
        req.setRequestId(key);
        req.setAttachmentIds(Arrays.asList(images));
        return req;
    }

    private MockMultipartFile picture() throws IOException {
        ByteArrayOutputStream stream = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(1, 1, BufferedImage.TYPE_INT_RGB), "png", stream);
        return new MockMultipartFile("file", stream.toByteArray());
    }
}
