package cn.iocoder.yudao.module.eco.service.responsibility;

import cn.iocoder.yudao.framework.common.exception.util.ServiceExceptionUtil;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportRowReqVO;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.DataFormatter;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.ss.usermodel.WorkbookFactory;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * 解析“政数看”责任清单。解析器只负责把目录文件转换成导入 DTO，
 * 不根据部门名称猜测系统部门，也不执行任何外部连接。
 */
@Component
public class EcoResponsibilityExcelParser {

    private static final int MAX_ROWS = 10_000;
    private static final int HEADER_SCAN_ROWS = 40;
    private static final Map<String, List<String>> HEADER_ALIASES = aliases();
    private final DataFormatter formatter = new DataFormatter();

    public List<EcoResponsibilityImportRowReqVO> parse(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty() || file.getSize() > 20 * 1024 * 1024L) {
            throw ServiceExceptionUtil.exception(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID);
        }
        String fileName = file.getOriginalFilename();
        if (fileName == null || !(fileName.toLowerCase(Locale.ROOT).endsWith(".xls")
                || fileName.toLowerCase(Locale.ROOT).endsWith(".xlsx"))) {
            throw ServiceExceptionUtil.exception(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID);
        }
        try (InputStream inputStream = file.getInputStream()) {
            return parse(inputStream);
        }
    }

    public List<EcoResponsibilityImportRowReqVO> parse(InputStream inputStream) throws IOException {
        if (inputStream == null) {
            throw ServiceExceptionUtil.exception(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID);
        }
        try (Workbook workbook = WorkbookFactory.create(inputStream)) {
            if (workbook.getNumberOfSheets() == 0) {
                throw ServiceExceptionUtil.exception(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID);
            }
            Sheet sheet = workbook.getSheetAt(0);
            Header header = locateHeader(sheet);
            List<EcoResponsibilityImportRowReqVO> result = new ArrayList<>();
            String lastTopic = null;
            String lastDept = null;
            String lastPrimary = null;
            for (int rowIndex = header.dataStartRow; rowIndex <= sheet.getLastRowNum(); rowIndex++) {
                Row row = sheet.getRow(rowIndex);
                if (isBlank(row, header.maxColumn)) {
                    continue;
                }
                if (result.size() >= MAX_ROWS) {
                    throw ServiceExceptionUtil.exception(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID);
                }
                EcoResponsibilityImportRowReqVO request = toRequest(row, header, lastTopic, lastDept, lastPrimary);
                lastTopic = firstNonBlank(request.getTopicName(), lastTopic);
                lastDept = firstNonBlank(request.getDeptName(), lastDept);
                lastPrimary = firstNonBlank(request.getPrimaryIndicatorName(), lastPrimary);
                result.add(request);
            }
            return result;
        } catch (Exception ex) {
            throw ServiceExceptionUtil.exception(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID);
        }
    }

    private Header locateHeader(Sheet sheet) {
        int last = Math.min(sheet.getLastRowNum(), HEADER_SCAN_ROWS);
        for (int rowIndex = 0; rowIndex <= last; rowIndex++) {
            Row row = sheet.getRow(rowIndex);
            if (row == null) {
                continue;
            }
            Map<String, Integer> columns = new HashMap<>();
            int maxColumn = Math.max(row.getLastCellNum(), 0);
            for (int column = 0; column < maxColumn; column++) {
                String value = normalize(cellValue(row.getCell(column)));
                if (value.isEmpty()) {
                    continue;
                }
                for (Map.Entry<String, List<String>> entry : HEADER_ALIASES.entrySet()) {
                    if (matches(value, entry.getValue())) {
                        columns.putIfAbsent(entry.getKey(), column);
                    }
                }
            }
            if (columns.containsKey("topic") && columns.containsKey("dept")
                    && columns.containsKey("primary")) {
                Map<String, Integer> frequencyColumns = new LinkedHashMap<>();
                int dataStartRow = rowIndex + 1;
                Row subHeader = sheet.getRow(rowIndex + 1);
                if (subHeader != null) {
                    for (int column = 0; column < Math.max(subHeader.getLastCellNum(), 0); column++) {
                        String value = normalize(cellValue(subHeader.getCell(column)));
                        if (value.isEmpty()) {
                            continue;
                        }
                        if (value.contains("分管领导")) {
                            columns.put("leader", column);
                        } else if (value.contains("科室负责人")) {
                            columns.put("section", column);
                        } else if (value.contains("工作人员")) {
                            columns.put("staff", column);
                        }
                        String frequency = frequencyName(value);
                        if (frequency != null) {
                            frequencyColumns.put(frequency, column);
                        }
                    }
                    if (!frequencyColumns.isEmpty()
                            || columns.containsKey("leader") || columns.containsKey("section")) {
                        dataStartRow = rowIndex + 2;
                    }
                }
                return new Header(rowIndex, maxColumn, dataStartRow, columns, frequencyColumns);
            }
        }
        throw ServiceExceptionUtil.exception(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID);
    }

    private EcoResponsibilityImportRowReqVO toRequest(Row row, Header header,
                                                       String lastTopic, String lastDept, String lastPrimary) {
        String provisionMode = value(row, header.columns.get("provision"));
        String sourceType = sourceType(provisionMode, value(row, header.columns.get("source")));
        return new EcoResponsibilityImportRowReqVO()
                .setTopicName(firstNonBlank(value(row, header.columns.get("topic")), lastTopic))
                .setDeptName(firstNonBlank(value(row, header.columns.get("dept")), lastDept))
                .setPrimaryIndicatorName(firstNonBlank(value(row, header.columns.get("primary")), lastPrimary))
                .setSecondaryIndicatorName(value(row, header.columns.get("secondary")))
                .setSourceType(sourceType)
                .setUpdateRule(updateRule(row, header))
                .setProvisionMode(provisionMode)
                .setLeaderName(value(row, header.columns.get("leader")))
                .setSectionOwnerName(value(row, header.columns.get("section")))
                .setStaffName(value(row, header.columns.get("staff")))
                .setContactPhone(value(row, header.columns.get("phone")));
    }

    private String updateRule(Row row, Header header) {
        String explicit = value(row, header.columns.get("update"));
        if (!normalize(explicit).isEmpty()) {
            return explicit;
        }
        for (Map.Entry<String, Integer> entry : header.frequencyColumns.entrySet()) {
            if (isMarked(value(row, entry.getValue()))) {
                return entry.getKey();
            }
        }
        return value(row, header.columns.get("updateNote"));
    }

    private static boolean isMarked(String value) {
        String normalized = normalize(value);
        return "√".equals(normalized) || "✓".equals(normalized) || "是".equals(normalized)
                || "Y".equals(normalized) || "YES".equals(normalized) || "TRUE".equals(normalized)
                || "1".equals(normalized);
    }

    private static String firstNonBlank(String value, String fallback) {
        return normalize(value).isEmpty() ? fallback : value;
    }

    private static String frequencyName(String value) {
        if (value.contains("每天")) {
            return "每天";
        }
        if (value.contains("月度") || value.contains("每月")) {
            return "月度";
        }
        if (value.contains("季度") || value.contains("每季")) {
            return "季度";
        }
        if (value.contains("半年度") || value.contains("半年")) {
            return "半年度";
        }
        if (value.contains("年度") || value.contains("每年")) {
            return "年度";
        }
        return null;
    }

    private String sourceType(String provisionMode, String source) {
        String text = normalize(provisionMode + " " + source);
        if (text.contains("接口") || text.contains("API")) {
            return "API";
        }
        if (text.contains("文件") || text.contains("EXCEL") || text.contains("FTP")) {
            return "FILE";
        }
        return "MANUAL";
    }

    private boolean isBlank(Row row, int maxColumn) {
        if (row == null) {
            return true;
        }
        for (int column = 0; column < maxColumn; column++) {
            if (!normalize(cellValue(row.getCell(column))).isEmpty()) {
                return false;
            }
        }
        return true;
    }

    private String value(Row row, Integer column) {
        return column == null ? null : cellValue(row.getCell(column));
    }

    private String cellValue(Cell cell) {
        return cell == null ? "" : formatter.formatCellValue(cell);
    }

    private static boolean matches(String value, List<String> aliases) {
        for (String alias : aliases) {
            if (value.equals(alias) || value.contains(alias)) {
                return true;
            }
        }
        return false;
    }

    private static String normalize(String value) {
        return value == null ? "" : value.replace('\n', ' ').replace('\r', ' ')
                .replaceAll("\\s+", "").trim().toUpperCase(Locale.ROOT);
    }

    private static Map<String, List<String>> aliases() {
        Map<String, List<String>> aliases = new HashMap<>();
        aliases.put("topic", Arrays.asList("专题", "主题", "领域", "业务领域", "数据主题"));
        aliases.put("dept", Arrays.asList("责任部门", "提供部门", "牵头部门", "部门名称", "部门"));
        aliases.put("primary", Arrays.asList("一级指标", "一级目录", "指标名称", "指标"));
        aliases.put("secondary", Arrays.asList("二级指标", "二级目录", "指标项", "子指标"));
        aliases.put("update", Arrays.asList("更新频率", "更新规则", "频率"));
        aliases.put("updateNote", Arrays.asList("数据更新时间", "更新时间说明"));
        aliases.put("provision", Arrays.asList("提供方式", "数据提供方式", "采集方式", "报送方式"));
        aliases.put("source", Arrays.asList("数据来源", "来源类型", "来源"));
        aliases.put("leader", Arrays.asList("分管领导", "领导"));
        aliases.put("section", Arrays.asList("科室负责人", "科室"));
        aliases.put("staff", Arrays.asList("经办人", "联系人", "填报人"));
        aliases.put("phone", Arrays.asList("联系电话", "联系方式", "手机号", "电话"));
        return Collections.unmodifiableMap(aliases);
    }

    private static final class Header {
        private final int rowIndex;
        private final int maxColumn;
        private final int dataStartRow;
        private final Map<String, Integer> columns;
        private final Map<String, Integer> frequencyColumns;

        private Header(int rowIndex, int maxColumn, int dataStartRow,
                       Map<String, Integer> columns, Map<String, Integer> frequencyColumns) {
            this.rowIndex = rowIndex;
            this.maxColumn = maxColumn;
            this.dataStartRow = dataStartRow;
            this.columns = columns;
            this.frequencyColumns = frequencyColumns;
        }
    }
}
