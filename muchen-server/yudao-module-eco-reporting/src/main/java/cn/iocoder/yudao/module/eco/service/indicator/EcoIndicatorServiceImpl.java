package cn.iocoder.yudao.module.eco.service.indicator;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorImportPreviewRespVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorPageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.indicator.vo.EcoIndicatorSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import cn.iocoder.yudao.module.system.api.dept.dto.DeptRespDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 指标管理业务。 */
@Service
@Validated
public class EcoIndicatorServiceImpl implements EcoIndicatorService {

    private static final Pattern CODE_PATTERN = Pattern.compile("^[A-Za-z0-9_-]{1,64}$");

    @Resource
    private EcoIndicatorMapper indicatorMapper;
    @Resource
    private DeptApi deptApi;

    @Override
    public Long createIndicator(EcoIndicatorSaveReqVO reqVO) {
        validate(reqVO, null, true);
        EcoIndicatorDO indicator = toDO(reqVO);
        indicator.setLevel(resolveLevel(reqVO.getParentId()));
        indicatorMapper.insert(indicator);
        return indicator.getId();
    }

    @Override
    public void updateIndicator(EcoIndicatorSaveReqVO reqVO) {
        if (reqVO.getId() == null) {
            throw exception(ErrorCodeConstants.INDICATOR_NOT_EXISTS);
        }
        validateExists(reqVO.getId());
        validate(reqVO, reqVO.getId(), true);
        EcoIndicatorDO indicator = toDO(reqVO)
                .setId(reqVO.getId())
                .setLevel(resolveLevel(reqVO.getParentId()));
        indicatorMapper.updateById(indicator);
    }

    @Override
    public void deleteIndicator(Long id) {
        validateExists(id);
        if (indicatorMapper.selectCountByParentId(id) > 0) {
            throw exception(ErrorCodeConstants.INDICATOR_HAS_CHILDREN);
        }
        indicatorMapper.deleteById(id);
    }

    @Override
    public EcoIndicatorDO getIndicator(Long id) {
        return id == null ? null : indicatorMapper.selectById(id);
    }

    @Override
    public PageResult<EcoIndicatorDO> getIndicatorPage(EcoIndicatorPageReqVO reqVO) {
        return indicatorMapper.selectPage(reqVO);
    }

    @Override
    public EcoIndicatorImportPreviewRespVO previewImport(EcoIndicatorImportPreviewReqVO reqVO) {
        EcoIndicatorImportPreviewRespVO preview = new EcoIndicatorImportPreviewRespVO()
                .setTotal(reqVO.getRows().size());
        Set<String> codes = new HashSet<>();
        int rowNumber = 0;
        for (EcoIndicatorSaveReqVO row : reqVO.getRows()) {
            rowNumber++;
            String error = validateImportRow(row, codes);
            if (error == null) {
                codes.add(row.getCode());
                preview.getValidRows().add(row);
            } else {
                preview.getErrors().add(new EcoIndicatorImportPreviewRespVO.ImportError()
                        .setRowNumber(rowNumber).setCode(row.getCode()).setMessage(error));
            }
        }
        return preview.setValidCount(preview.getValidRows().size())
                .setErrorCount(preview.getErrors().size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int confirmImport(EcoIndicatorImportPreviewReqVO reqVO) {
        EcoIndicatorImportPreviewRespVO preview = previewImport(reqVO);
        if (!preview.getErrors().isEmpty()) {
            throw exception(ErrorCodeConstants.INDICATOR_IMPORT_INVALID);
        }
        int createdCount = 0;
        for (EcoIndicatorSaveReqVO row : preview.getValidRows()) {
            // 编码是租户内的幂等键，重试同一批导入时跳过已存在记录。
            if (indicatorMapper.selectByCode(row.getCode()) == null) {
                createIndicator(row);
                createdCount++;
            }
        }
        return createdCount;
    }

    private String validateImportRow(EcoIndicatorSaveReqVO row, Set<String> codes) {
        try {
            validate(row, null, false);
            if (!codes.add(row.getCode())) {
                return "导入数据中指标编码重复";
            }
            return null;
        } catch (ServiceException ex) {
            return ex.getMessage();
        }
    }

    private void validate(EcoIndicatorSaveReqVO reqVO, Long currentId, boolean checkDuplicate) {
        if (reqVO == null || StrUtil.isBlank(reqVO.getName()) || StrUtil.isBlank(reqVO.getCode())
                || StrUtil.isBlank(reqVO.getDataType())) {
            throw exception(ErrorCodeConstants.INDICATOR_NOT_EXISTS);
        }
        if (!CODE_PATTERN.matcher(reqVO.getCode()).matches()) {
            throw exception(ErrorCodeConstants.INDICATOR_CODE_INVALID);
        }
        if (reqVO.getMinValue() != null && reqVO.getMaxValue() != null
                && reqVO.getMinValue().compareTo(reqVO.getMaxValue()) > 0) {
            throw exception(ErrorCodeConstants.INDICATOR_VALUE_RANGE_INVALID);
        }
        if ((reqVO.getMinValue() != null || reqVO.getMaxValue() != null)
                && !isNumericDataType(reqVO.getDataType())) {
            throw exception(ErrorCodeConstants.INDICATOR_THRESHOLD_NOT_SUPPORTED);
        }
        if (currentId != null && currentId.equals(reqVO.getParentId())) {
            throw exception(ErrorCodeConstants.INDICATOR_PARENT_CYCLE);
        }
        if (reqVO.getParentId() != null && reqVO.getParentId() > 0
                && indicatorMapper.selectById(reqVO.getParentId()) == null) {
            throw exception(ErrorCodeConstants.INDICATOR_PARENT_NOT_EXISTS);
        }
        if (reqVO.getDeptId() != null) {
            DeptRespDTO dept = deptApi.getDept(reqVO.getDeptId());
            if (dept == null || dept.getStatus() == null || dept.getStatus() != 0) {
                throw exception(ErrorCodeConstants.INDICATOR_DEPT_NOT_EXISTS);
            }
        }
        if (checkDuplicate) {
            EcoIndicatorDO existing = indicatorMapper.selectByCode(reqVO.getCode());
            if (existing != null && !existing.getId().equals(currentId)) {
                throw exception(ErrorCodeConstants.INDICATOR_CODE_DUPLICATE);
            }
        }
    }

    private void validateExists(Long id) {
        if (indicatorMapper.selectById(id) == null) {
            throw exception(ErrorCodeConstants.INDICATOR_NOT_EXISTS);
        }
    }

    private int resolveLevel(Long parentId) {
        if (parentId == null || parentId == 0) {
            return 1;
        }
        EcoIndicatorDO parent = indicatorMapper.selectById(parentId);
        return parent == null || parent.getLevel() == null ? 2 : parent.getLevel() + 1;
    }

    private static boolean isNumericDataType(String dataType) {
        String normalized = dataType.toUpperCase(Locale.ROOT);
        return "DECIMAL".equals(normalized) || "NUMBER".equals(normalized)
                || "INTEGER".equals(normalized) || "INT".equals(normalized)
                || "DOUBLE".equals(normalized) || "FLOAT".equals(normalized);
    }

    private static EcoIndicatorDO toDO(EcoIndicatorSaveReqVO reqVO) {
        return new EcoIndicatorDO()
                .setParentId(reqVO.getParentId() == null ? 0L : reqVO.getParentId())
                .setName(reqVO.getName())
                .setCode(reqVO.getCode())
                .setUnit(reqVO.getUnit())
                .setDataType(reqVO.getDataType())
                .setDeptId(reqVO.getDeptId())
                .setMinValue(reqVO.getMinValue())
                .setMaxValue(reqVO.getMaxValue())
                .setSort(reqVO.getSort())
                .setStatus(reqVO.getStatus());
    }
}
