package cn.iocoder.yudao.module.eco.service.template;

import cn.hutool.core.util.StrUtil;
import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.framework.common.pojo.PageResult;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateFieldSaveReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplatePageReqVO;
import cn.iocoder.yudao.module.eco.controller.admin.template.vo.EcoTemplateSaveReqVO;
import cn.iocoder.yudao.module.eco.dal.dataobject.indicator.EcoIndicatorDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateDO;
import cn.iocoder.yudao.module.eco.dal.dataobject.template.EcoTemplateFieldDO;
import cn.iocoder.yudao.module.eco.dal.mysql.indicator.EcoIndicatorMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateFieldMapper;
import cn.iocoder.yudao.module.eco.dal.mysql.template.EcoTemplateMapper;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import cn.iocoder.yudao.module.system.api.dept.DeptApi;
import cn.iocoder.yudao.module.system.api.dept.dto.DeptRespDTO;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;

import javax.annotation.Resource;
import java.util.Collections;
import java.util.List;

import static cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil.exception;

/** 报表模板业务实现。 */
@Service
@Validated
public class EcoTemplateServiceImpl implements EcoTemplateService {

    private static final String DEFAULT_RULE = "SUM";

    @Resource
    private EcoTemplateMapper templateMapper;
    @Resource
    private EcoTemplateFieldMapper fieldMapper;
    @Resource
    private EcoIndicatorMapper indicatorMapper;
    @Resource
    private DeptApi deptApi;

    @Override
    public Long createTemplate(EcoTemplateSaveReqVO reqVO) {
        validateTemplate(reqVO, null);
        EcoTemplateDO template = toDO(reqVO);
        templateMapper.insert(template);
        return template.getId();
    }

    @Override
    public void updateTemplate(EcoTemplateSaveReqVO reqVO) {
        if (reqVO == null || reqVO.getId() == null || templateMapper.selectById(reqVO.getId()) == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        validateTemplate(reqVO, reqVO.getId());
        templateMapper.updateById(toDO(reqVO).setId(reqVO.getId()));
    }

    @Override
    public void deleteTemplate(Long id) {
        validateTemplateExists(id);
        Long fieldCount = fieldMapper.selectCountByTemplateId(id);
        if (fieldCount != null && fieldCount > 0) {
            throw exception(ErrorCodeConstants.TEMPLATE_HAS_FIELDS);
        }
        templateMapper.deleteById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long copyTemplate(Long id) {
        EcoTemplateDO source = validateTemplateExists(id);
        String copiedName = source.getName() + "-副本";
        if (templateMapper.selectByIdentity(source.getIssuingDeptId(), copiedName, source.getFrequency()) != null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NAME_DUPLICATE);
        }
        EcoTemplateDO copied = new EcoTemplateDO()
                .setIssuingDeptId(source.getIssuingDeptId()).setName(copiedName)
                .setFrequency(source.getFrequency()).setAggregateEnabled(source.getAggregateEnabled())
                .setStatus(source.getStatus()).setDescription(source.getDescription()).setRemark(source.getRemark());
        templateMapper.insert(copied);
        for (EcoTemplateFieldDO sourceField : safeFields(id)) {
            EcoTemplateFieldDO copiedField = new EcoTemplateFieldDO()
                    .setTemplateId(copied.getId()).setIndicatorId(sourceField.getIndicatorId())
                    .setAggregateRule(sourceField.getAggregateRule())
                    .setAggregateFixedValue(sourceField.getAggregateFixedValue())
                    .setSort(sourceField.getSort()).setRequired(sourceField.getRequired());
            fieldMapper.insert(copiedField);
        }
        return copied.getId();
    }

    @Override
    public EcoTemplateDO getTemplate(Long id) {
        return id == null ? null : templateMapper.selectById(id);
    }

    @Override
    public PageResult<EcoTemplateDO> getTemplatePage(EcoTemplatePageReqVO reqVO) {
        return templateMapper.selectPage(reqVO);
    }

    @Override
    public List<EcoTemplateFieldDO> getFields(Long templateId) {
        if (templateId == null || templateMapper.selectById(templateId) == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        return safeFields(templateId);
    }

    @Override
    public Long saveField(EcoTemplateFieldSaveReqVO reqVO) {
        validateField(reqVO);
        EcoTemplateFieldDO field = toFieldDO(reqVO);
        if (reqVO.getId() == null) {
            fieldMapper.insert(field);
            return field.getId();
        }
        EcoTemplateFieldDO current = fieldMapper.selectById(reqVO.getId());
        if (current == null || !reqVO.getTemplateId().equals(current.getTemplateId())) {
            throw exception(ErrorCodeConstants.TEMPLATE_FIELD_DUPLICATE);
        }
        fieldMapper.updateById(field.setId(reqVO.getId()));
        return reqVO.getId();
    }

    @Override
    public void deleteField(Long id) {
        if (id == null || fieldMapper.selectById(id) == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        fieldMapper.deleteById(id);
    }

    private void validateTemplate(EcoTemplateSaveReqVO reqVO, Long currentId) {
        if (reqVO == null || StrUtil.isBlank(reqVO.getName()) || StrUtil.isBlank(reqVO.getFrequency())
                || reqVO.getIssuingDeptId() == null || reqVO.getStatus() == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        DeptRespDTO dept = deptApi.getDept(reqVO.getIssuingDeptId());
        if (dept == null || dept.getStatus() == null || dept.getStatus() != 0) {
            throw exception(ErrorCodeConstants.TEMPLATE_DEPT_NOT_EXISTS);
        }
        EcoTemplateDO existing = templateMapper.selectByIdentity(reqVO.getIssuingDeptId(), reqVO.getName(), reqVO.getFrequency());
        if (existing != null && (currentId == null || !currentId.equals(existing.getId()))) {
            throw exception(ErrorCodeConstants.TEMPLATE_NAME_DUPLICATE);
        }
    }

    private void validateField(EcoTemplateFieldSaveReqVO reqVO) {
        if (reqVO == null || reqVO.getTemplateId() == null || reqVO.getIndicatorId() == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        if (templateMapper.selectById(reqVO.getTemplateId()) == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        EcoIndicatorDO indicator = indicatorMapper.selectById(reqVO.getIndicatorId());
        if (indicator == null || indicator.getStatus() == null || indicator.getStatus() != 0) {
            throw exception(ErrorCodeConstants.TEMPLATE_INDICATOR_NOT_EXISTS);
        }
        String rule = StrUtil.blankToDefault(reqVO.getAggregateRule(), DEFAULT_RULE).toUpperCase();
        if (!"SUM".equals(rule) && !"AVG".equals(rule) && !"MIN".equals(rule)
                && !"MAX".equals(rule) && !"COUNT".equals(rule) && !"IGNORE".equals(rule)
                && !"FIXED".equals(rule)) {
            throw exception(ErrorCodeConstants.TEMPLATE_RULE_NOT_SUPPORTED);
        }
        if (reqVO.getAggregateFixedValue() != null && !"FIXED".equals(rule)) {
            throw exception(ErrorCodeConstants.TEMPLATE_FIXED_VALUE_INVALID);
        }
        if ("FIXED".equals(rule) && reqVO.getAggregateFixedValue() == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_FIXED_VALUE_INVALID);
        }
        EcoTemplateFieldDO duplicate = fieldMapper.selectByTemplateAndIndicator(reqVO.getTemplateId(), reqVO.getIndicatorId());
        if (duplicate != null && (reqVO.getId() == null || !reqVO.getId().equals(duplicate.getId()))) {
            throw exception(ErrorCodeConstants.TEMPLATE_FIELD_DUPLICATE);
        }
    }

    private EcoTemplateDO validateTemplateExists(Long id) {
        EcoTemplateDO template = id == null ? null : templateMapper.selectById(id);
        if (template == null) {
            throw exception(ErrorCodeConstants.TEMPLATE_NOT_EXISTS);
        }
        return template;
    }

    private List<EcoTemplateFieldDO> safeFields(Long templateId) {
        List<EcoTemplateFieldDO> fields = fieldMapper.selectListByTemplateId(templateId);
        return fields == null ? Collections.emptyList() : fields;
    }

    private static EcoTemplateDO toDO(EcoTemplateSaveReqVO reqVO) {
        return new EcoTemplateDO().setIssuingDeptId(reqVO.getIssuingDeptId()).setName(reqVO.getName())
                .setFrequency(reqVO.getFrequency()).setAggregateEnabled(reqVO.getAggregateEnabled())
                .setStatus(reqVO.getStatus()).setDescription(reqVO.getDescription()).setRemark(reqVO.getRemark());
    }

    private static EcoTemplateFieldDO toFieldDO(EcoTemplateFieldSaveReqVO reqVO) {
        String rule = StrUtil.blankToDefault(reqVO.getAggregateRule(), DEFAULT_RULE).toUpperCase();
        return new EcoTemplateFieldDO().setTemplateId(reqVO.getTemplateId()).setIndicatorId(reqVO.getIndicatorId())
                .setAggregateRule(rule).setAggregateFixedValue(reqVO.getAggregateFixedValue())
                .setSort(reqVO.getSort()).setRequired(reqVO.getRequired());
    }
}
