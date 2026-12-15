package cn.iocoder.yudao.module.feedback.service;

import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.framework.common.util.object.BeanUtils;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackCreateReqVO;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackPageReqVO;
import cn.iocoder.yudao.module.feedback.controller.vo.FeedbackRespVO;
import cn.iocoder.yudao.module.feedback.dal.dataobject.FeedbackAttachmentDO;
import cn.iocoder.yudao.module.feedback.dal.dataobject.FeedbackTicketDO;
import cn.iocoder.yudao.module.feedback.dal.mysql.FeedbackAttachmentMapper;
import cn.iocoder.yudao.module.feedback.dal.mysql.FeedbackTicketMapper;
import com.baomidou.mybatisplus.core.toolkit.Wrappers;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import javax.annotation.Resource;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;
import javax.imageio.stream.MemoryCacheImageInputStream;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception0;
import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.invalidParamException;

@Service
public class FeedbackService {

    private static final int PENDING = 0;
    private static final int PROCESSING = 1;
    private static final int REPLIED = 2;
    private static final int DRAFT_HOURS = 24;

    @Resource
    private FeedbackTicketMapper ticketMapper;
    @Resource
    private FeedbackAttachmentMapper attachmentMapper;

    @Transactional(rollbackFor = Exception.class)
    public Long create(long memberId, FeedbackCreateReqVO req) {
        List<Long> ids = req.getAttachmentIds() == null ? Collections.emptyList() : req.getAttachmentIds();
        FeedbackTicketDO ticket = new FeedbackTicketDO();
        ticket.setMemberId(memberId);
        ticket.setRequestId(req.getRequestId().trim());
        ticket.setContent(req.getContent().trim());
        ticket.setStatus(PENDING);
        try {
            ticketMapper.insert(ticket);
        } catch (DuplicateKeyException duplicate) {
            // 由租户、会员、提交标识的唯一索引串行化并发提交，只有同一份请求能复用结果。
            FeedbackTicketDO previous = ticketMapper.selectOne(FeedbackTicketDO::getMemberId, memberId,
                    FeedbackTicketDO::getRequestId, ticket.getRequestId());
            if (previous == null) {
                throw duplicate;
            }
            List<Long> attached = attachmentMapper.selectIds(previous.getId());
            if (!previous.getContent().equals(ticket.getContent())
                    || attached.size() != ids.size() || !ids.containsAll(attached)) {
                throw invalidParamException("该提交标识已使用，请重新提交");
            }
            return previous.getId();
        }
        if (!ids.isEmpty()) {
            FeedbackAttachmentDO binding = new FeedbackAttachmentDO();
            binding.setTicketId(ticket.getId());
            int count = attachmentMapper.update(binding, Wrappers.<FeedbackAttachmentDO>lambdaQuery()
                    .eq(FeedbackAttachmentDO::getMemberId, memberId)
                    .isNull(FeedbackAttachmentDO::getTicketId)
                    .ge(FeedbackAttachmentDO::getCreateTime, LocalDateTime.now().minusHours(DRAFT_HOURS))
                    .in(FeedbackAttachmentDO::getId, ids));
            if (count != ids.size()) {
                throw invalidParamException("图片无效或已过期，请重新上传");
            }
        }
        return ticket.getId();
    }

    // 会员端传入当前登录会员，只有持查询权限的管理端可查询租户下全部反馈。
    public PageResult<FeedbackRespVO> getPage(Long memberId, FeedbackPageReqVO params) {
        return BeanUtils.toBean(ticketMapper.selectPage(memberId, params), FeedbackRespVO.class);
    }

    public FeedbackRespVO get(Long memberId, Long id) {
        FeedbackTicketDO ticket = ticketMapper.selectOne(Wrappers.<FeedbackTicketDO>lambdaQuery()
                .eq(FeedbackTicketDO::getId, id)
                .eq(memberId != null, FeedbackTicketDO::getMemberId, memberId));
        if (ticket == null) {
            throw exception0(1_050_000_000, "反馈不存在");
        }
        FeedbackRespVO result = BeanUtils.toBean(ticket, FeedbackRespVO.class);
        result.setAttachmentIds(attachmentMapper.selectIds(id));
        return result;
    }

    public void accept(Long id) {
        transition(id, PENDING, PROCESSING, null);
    }

    public void reply(Long id, String reply) {
        transition(id, PROCESSING, REPLIED, reply.trim());
    }

    private void transition(Long id, int expected, int next, String reply) {
        FeedbackTicketDO change = new FeedbackTicketDO();
        change.setStatus(next);
        change.setReply(reply);
        int count = ticketMapper.update(change, Wrappers.<FeedbackTicketDO>lambdaQuery()
                .eq(FeedbackTicketDO::getId, id)
                .eq(FeedbackTicketDO::getStatus, expected));
        if (count != 1) {
            throw exception0(1_050_000_001, "反馈不存在或状态已变更，请刷新后重试");
        }
    }

    public Long upload(long memberId, MultipartFile file) throws IOException {
        if (file.isEmpty() || file.getSize() > 2 * 1024 * 1024) {
            throw invalidParamException("请上传大小不超过 2 MB 的图片");
        }
        FeedbackAttachmentDO image = new FeedbackAttachmentDO();
        image.setMemberId(memberId);
        image.setContent(file.getBytes());
        image.setMediaType(detectImageType(image.getContent()));
        attachmentMapper.deleteExpired(LocalDateTime.now().minusHours(DRAFT_HOURS));
        attachmentMapper.insert(image);
        return image.getId();
    }

    // 使用图片实际格式，限制解码尺寸，不信任上传文件名或 Content-Type。
    private String detectImageType(byte[] content) {
        try (MemoryCacheImageInputStream input = new MemoryCacheImageInputStream(new ByteArrayInputStream(content))) {
            Iterator<ImageReader> readers = ImageIO.getImageReaders(input);
            if (readers.hasNext()) {
                ImageReader reader = readers.next();
                try {
                    reader.setInput(input);
                    String format = reader.getFormatName();
                    if (("JPEG".equalsIgnoreCase(format) || "PNG".equalsIgnoreCase(format))
                            && (long) reader.getWidth(0) * reader.getHeight(0) <= 16000000L) {
                        reader.read(0);
                        return "JPEG".equalsIgnoreCase(format) ? "image/jpeg" : "image/png";
                    }
                } finally {
                    reader.dispose();
                }
            }
        } catch (IOException e) {
            throw invalidParamException("图片损坏，请重新选择");
        }
        throw invalidParamException("请上传不超过 1600 万像素的 JPEG 或 PNG 图片");
    }

    public FeedbackAttachmentDO getAttachment(Long memberId, Long id) {
        FeedbackAttachmentDO image = attachmentMapper.selectOne(Wrappers.<FeedbackAttachmentDO>lambdaQuery()
                .eq(FeedbackAttachmentDO::getId, id)
                .eq(memberId != null, FeedbackAttachmentDO::getMemberId, memberId)
                .isNotNull(memberId == null, FeedbackAttachmentDO::getTicketId));
        if (image == null) {
            throw exception0(1_050_000_002, "图片不存在");
        }
        return image;
    }
}
