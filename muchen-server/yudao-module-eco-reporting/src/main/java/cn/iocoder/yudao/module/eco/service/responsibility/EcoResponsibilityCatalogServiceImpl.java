package cn.iocoder.yudao.module.eco.service.responsibility;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportRowReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityPageReqVO;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoResponsibilityDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.responsibility.EcoTopicDO;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoResponsibilityMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.responsibility.EcoTopicMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Collections;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 责任清单目录服务。 */
@Service
@Validated
public class EcoResponsibilityCatalogServiceImpl implements EcoResponsibilityCatalogService {

    private static final String SOURCE_MANUAL = "MANUAL";
    private static final Set<String> SUPPORTED_SOURCE_TYPES = new HashSet<>();

    static {
        SUPPORTED_SOURCE_TYPES.add(SOURCE_MANUAL);
        SUPPORTED_SOURCE_TYPES.add("API");
        SUPPORTED_SOURCE_TYPES.add("FILE");
    }

    @Resource
    private EcoTopicMapper topicMapper;
    @Resource
    private EcoResponsibilityMapper responsibilityMapper;
    @Resource
    private DeptApi deptApi;

    @Override
    public EcoResponsibilityImportPreviewRespVO previewImport(List<EcoResponsibilityImportRowReqVO> rows) {
        List<EcoResponsibilityImportRowReqVO> safeRows = rows == null ? Collections.emptyList() : rows;
        EcoResponsibilityImportPreviewRespVO preview = new EcoResponsibilityImportPreviewRespVO()
                .setTotal(safeRows.size());
        Set<String> keys = new HashSet<>();
        for (int i = 0; i < safeRows.size(); i++) {
            EcoResponsibilityImportRowReqVO normalized = normalize(safeRows.get(i));
            String error = validate(normalized, keys);
            if (error == null) {
                keys.add(uniqueKey(normalized));
                preview.getValidRows().add(normalized);
            } else {
                preview.getErrors().add(new EcoResponsibilityImportPreviewRespVO.ImportError()
                        .setRowNumber(i + 1)
                        .setDeptName(normalized.getDeptName())
                        .setPrimaryIndicatorName(normalized.getPrimaryIndicatorName())
                        .setMessage(error));
            }
        }
        return preview.setValidCount(preview.getValidRows().size())
                .setErrorCount(preview.getErrors().size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int confirmImport(List<EcoResponsibilityImportRowReqVO> rows, Map<String, Long> deptMappings) {
        EcoResponsibilityImportPreviewRespVO preview = previewImport(rows);
        if (!preview.getErrors().isEmpty()) {
            throw exception(ErrorCodeConstants.RESPONSIBILITY_IMPORT_INVALID);
        }
        Map<String, Long> normalizedMappings = normalizeMappings(deptMappings);
        Set<Long> mappedDeptIds = new HashSet<>();
        for (EcoResponsibilityImportRowReqVO row : preview.getValidRows()) {
            Long deptId = normalizedMappings.get(row.getDeptName());
            if (deptId == null || deptId <= 0) {
                throw exception(ErrorCodeConstants.RESPONSIBILITY_DEPT_MAPPING_REQUIRED);
            }
            mappedDeptIds.add(deptId);
        }
        if (deptApi == null) {
            throw new IllegalStateException("部门目录服务未配置");
        }
        try {
            deptApi.validateDeptList(new ArrayList<>(mappedDeptIds));
        } catch (RuntimeException ex) {
            throw exception(ErrorCodeConstants.RESPONSIBILITY_DEPT_MAPPING_REQUIRED);
        }
        int createdCount = 0;
        for (EcoResponsibilityImportRowReqVO row : preview.getValidRows()) {
            Long deptId = normalizedMappings.get(row.getDeptName());
            EcoTopicDO topic = topicMapper.selectByCode(buildTopicCode(row.getTopicName()));
            if (topic == null) {
                topic = new EcoTopicDO().setCode(buildTopicCode(row.getTopicName()))
                        .setName(row.getTopicName()).setStatus(0).setSort(0);
                topicMapper.insert(topic);
            }
            EcoResponsibilityDO existing = responsibilityMapper.selectByUniqueKey(topic.getId(), deptId,
                    row.getPrimaryIndicatorName(), row.getSecondaryIndicatorName());
            if (existing != null) {
                continue;
            }
            responsibilityMapper.insert(new EcoResponsibilityDO()
                    .setTopicId(topic.getId()).setDeptId(deptId).setSourceDeptName(row.getDeptName())
                    .setPrimaryIndicatorName(row.getPrimaryIndicatorName())
                    .setSecondaryIndicatorName(row.getSecondaryIndicatorName())
                    .setSourceType(row.getSourceType()).setUpdateRule(row.getUpdateRule())
                    .setProvisionMode(row.getProvisionMode()).setConfigStatus(resolveConfigStatus(row))
                    .setLeaderName(row.getLeaderName()).setSectionOwnerName(row.getSectionOwnerName())
                    .setStaffName(row.getStaffName()).setContactPhone(row.getContactPhone()));
            createdCount++;
        }
        return createdCount;
    }

    @Override
    public PageResult<EcoResponsibilityDO> getResponsibilityPage(EcoResponsibilityPageReqVO reqVO) {
        PageResult<EcoResponsibilityDO> result = responsibilityMapper.selectPage(reqVO.getSourceDeptName(), reqVO.getConfigStatus(),
                reqVO.getTopicId(), reqVO.getDeptId(), reqVO.getPageNo(), reqVO.getPageSize());
        Set<Long> topicIds = result.getList().stream().map(EcoResponsibilityDO::getTopicId)
                .filter(id -> id != null).collect(Collectors.toSet());
        Map<Long, String> topicNames = new HashMap<>();
        for (Long topicId : topicIds) {
            EcoTopicDO topic = topicMapper.selectById(topicId);
            if (topic != null) topicNames.put(topicId, topic.getName());
        }
        result.getList().forEach(item -> item.setTopicName(topicNames.get(item.getTopicId())));
        return result;
    }

    private static String validate(EcoResponsibilityImportRowReqVO row, Set<String> keys) {
        if (row == null || StrUtil.isBlank(row.getTopicName()) || StrUtil.isBlank(row.getDeptName())
                || StrUtil.isBlank(row.getPrimaryIndicatorName())) {
            return "主题、责任部门和一级指标不能为空";
        }
        if (!SUPPORTED_SOURCE_TYPES.contains(normalizeSourceType(row.getSourceType()))) {
            return "数据来源类型只支持 MANUAL、API、FILE";
        }
        if (keys.contains(uniqueKey(row))) {
            return "导入批次内责任项重复";
        }
        return null;
    }

    private static EcoResponsibilityImportRowReqVO normalize(EcoResponsibilityImportRowReqVO row) {
        if (row == null) {
            return new EcoResponsibilityImportRowReqVO();
        }
        return new EcoResponsibilityImportRowReqVO()
                .setTopicName(normalizeText(row.getTopicName())).setDeptName(normalizeText(row.getDeptName()))
                .setPrimaryIndicatorName(normalizeText(row.getPrimaryIndicatorName()))
                .setSecondaryIndicatorName(normalizeText(row.getSecondaryIndicatorName()))
                .setSourceType(normalizeSourceType(row.getSourceType())).setUpdateRule(normalizeText(row.getUpdateRule()))
                .setProvisionMode(normalizeText(row.getProvisionMode())).setLeaderName(normalizeText(row.getLeaderName()))
                .setSectionOwnerName(normalizeText(row.getSectionOwnerName())).setStaffName(normalizeText(row.getStaffName()))
                .setContactPhone(normalizeText(row.getContactPhone()));
    }

    private static String normalizeText(String text) {
        return StrUtil.isBlank(text) ? null : text.trim().replaceAll("\\s+", " ");
    }

    private static String normalizeSourceType(String sourceType) {
        return StrUtil.isBlank(sourceType) ? SOURCE_MANUAL : sourceType.trim().toUpperCase(Locale.ROOT);
    }

    private static String uniqueKey(EcoResponsibilityImportRowReqVO row) {
        return String.join("|", safe(row.getTopicName()), safe(row.getDeptName()),
                safe(row.getPrimaryIndicatorName()), safe(row.getSecondaryIndicatorName()));
    }

    private static Map<String, Long> normalizeMappings(Map<String, Long> mappings) {
        Map<String, Long> result = new HashMap<>();
        if (mappings != null) {
            mappings.forEach((key, value) -> {
                String normalizedKey = normalizeText(key);
                if (normalizedKey != null && value != null) {
                    result.put(normalizedKey, value);
                }
            });
        }
        return result;
    }

    private static String resolveConfigStatus(EcoResponsibilityImportRowReqVO row) {
        return StrUtil.isBlank(row.getUpdateRule()) ? "PENDING_RULE" : "READY";
    }

    private static String buildTopicCode(String topicName) {
        return "TOPIC_" + sha256(topicName).substring(0, 16);
    }

    private static String sha256(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            StringBuilder result = new StringBuilder(digest.length * 2);
            for (byte item : digest) {
                result.append(String.format("%02x", item));
            }
            return result.toString();
        } catch (NoSuchAlgorithmException cause) {
            throw new IllegalStateException("JDK 未提供 SHA-256", cause);
        }
    }

    private static String safe(String value) {
        return value == null ? "" : value;
    }
}
