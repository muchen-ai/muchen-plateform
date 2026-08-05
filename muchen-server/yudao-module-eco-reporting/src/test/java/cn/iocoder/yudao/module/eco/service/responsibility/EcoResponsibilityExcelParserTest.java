package cn.iocoder.yudao.module.eco.service.responsibility;

import cn.iocoder.yudao.framework.common.exception.ServiceException;
import cn.iocoder.yudao.module.eco.controller.admin.responsibility.vo.EcoResponsibilityImportRowReqVO;
import cn.iocoder.yudao.module.eco.enums.ErrorCodeConstants;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.apache.poi.hssf.usermodel.HSSFWorkbook;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.Assumptions;
import org.springframework.mock.web.MockMultipartFile;

import java.io.ByteArrayOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class EcoResponsibilityExcelParserTest {

    private final EcoResponsibilityExcelParser parser = new EcoResponsibilityExcelParser();

    @Test
    void parsesResponsibilityCatalogHeadersAndRows() throws Exception {
        XSSFWorkbook workbook = new XSSFWorkbook();
        try {
            org.apache.poi.ss.usermodel.Sheet sheet = workbook.createSheet("责任清单");
            org.apache.poi.ss.usermodel.Row header = sheet.createRow(2);
            header.createCell(0).setCellValue("专题");
            header.createCell(1).setCellValue("责任部门");
            header.createCell(2).setCellValue("一级指标");
            header.createCell(3).setCellValue("二级指标");
            header.createCell(4).setCellValue("更新频率");
            header.createCell(5).setCellValue("提供方式");
            org.apache.poi.ss.usermodel.Row row = sheet.createRow(3);
            row.createCell(0).setCellValue("宏观经济");
            row.createCell(1).setCellValue("市统计局");
            row.createCell(2).setCellValue("地区生产总值");
            row.createCell(3).setCellValue("本期值");
            row.createCell(4).setCellValue("月报");
            row.createCell(5).setCellValue("人工填报");
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            workbook.write(output);

            MockMultipartFile file = new MockMultipartFile("file", "catalog.xlsx",
                    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", output.toByteArray());
            List<EcoResponsibilityImportRowReqVO> rows = parser.parse(file);

            assertEquals(1, rows.size());
            assertEquals("宏观经济", rows.get(0).getTopicName());
            assertEquals("市统计局", rows.get(0).getDeptName());
            assertEquals("地区生产总值", rows.get(0).getPrimaryIndicatorName());
            assertEquals("MANUAL", rows.get(0).getSourceType());
        } finally {
            workbook.close();
        }
    }

    @Test
    void rejectsUnsupportedFileExtension() {
        MockMultipartFile file = new MockMultipartFile("file", "catalog.csv", "text/csv", "x".getBytes());

        ServiceException exception = assertThrows(ServiceException.class, () -> parser.parse(file));

        assertEquals(ErrorCodeConstants.RESPONSIBILITY_FILE_INVALID.getCode(), exception.getCode());
    }

    @Test
    void parsesLegacyXlsFile() throws Exception {
        HSSFWorkbook workbook = new HSSFWorkbook();
        try {
            org.apache.poi.ss.usermodel.Sheet sheet = workbook.createSheet("责任清单");
            org.apache.poi.ss.usermodel.Row header = sheet.createRow(0);
            header.createCell(0).setCellValue("数据主题");
            header.createCell(1).setCellValue("提供部门");
            header.createCell(2).setCellValue("指标名称");
            org.apache.poi.ss.usermodel.Row row = sheet.createRow(1);
            row.createCell(0).setCellValue("产业发展");
            row.createCell(1).setCellValue("市发改委");
            row.createCell(2).setCellValue("固定资产投资");
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            workbook.write(output);

            MockMultipartFile file = new MockMultipartFile("file", "catalog.xls",
                    "application/vnd.ms-excel", output.toByteArray());
            List<EcoResponsibilityImportRowReqVO> rows = parser.parse(file);

            assertEquals(1, rows.size());
            assertEquals("市发改委", rows.get(0).getDeptName());
            assertEquals("固定资产投资", rows.get(0).getPrimaryIndicatorName());
        } finally {
            workbook.close();
        }
    }

    @Test
    void parsesMergedResponsibilityHeadersAndCarriesValuesForward() throws Exception {
        HSSFWorkbook workbook = new HSSFWorkbook();
        try {
            org.apache.poi.ss.usermodel.Sheet sheet = workbook.createSheet("责任清单");
            org.apache.poi.ss.usermodel.Row header = sheet.createRow(2);
            header.createCell(0).setCellValue("序号");
            header.createCell(1).setCellValue("专题名称");
            header.createCell(2).setCellValue("部门名称");
            header.createCell(3).setCellValue("一级指标");
            header.createCell(4).setCellValue("二级指标");
            header.createCell(5).setCellValue("联系人");
            header.createCell(9).setCellValue("数据更新周期");
            header.createCell(14).setCellValue("数据更新时间");
            header.createCell(15).setCellValue("数据提供方式");
            org.apache.poi.ss.usermodel.Row subHeader = sheet.createRow(3);
            subHeader.createCell(5).setCellValue("分管领导");
            subHeader.createCell(6).setCellValue("科室负责人");
            subHeader.createCell(7).setCellValue("工作人员");
            subHeader.createCell(9).setCellValue("每天");
            subHeader.createCell(10).setCellValue("月度");
            subHeader.createCell(11).setCellValue("季度");
            subHeader.createCell(12).setCellValue("半年度");
            subHeader.createCell(13).setCellValue("年度");

            org.apache.poi.ss.usermodel.Row first = sheet.createRow(4);
            first.createCell(0).setCellValue(1);
            first.createCell(1).setCellValue("经济态势");
            first.createCell(2).setCellValue("市统计局");
            first.createCell(3).setCellValue("宏观经济");
            first.createCell(4).setCellValue("地区生产总值、增速");
            first.createCell(11).setCellValue("√");
            first.createCell(14).setCellValue("以省统计局发布时间为主");
            first.createCell(15).setCellValue("在线填报");
            org.apache.poi.ss.usermodel.Row second = sheet.createRow(5);
            second.createCell(0).setCellValue(2);
            second.createCell(4).setCellValue("全省排名情况");
            second.createCell(11).setCellValue("√");
            second.createCell(14).setCellValue("以省统计局发布时间为主");
            second.createCell(15).setCellValue("在线填报");
            ByteArrayOutputStream output = new ByteArrayOutputStream();
            workbook.write(output);

            MockMultipartFile file = new MockMultipartFile("file", "responsibility.xls",
                    "application/vnd.ms-excel", output.toByteArray());
            List<EcoResponsibilityImportRowReqVO> rows = parser.parse(file);

            assertEquals(2, rows.size());
            assertEquals("市统计局", rows.get(1).getDeptName());
            assertEquals("宏观经济", rows.get(1).getPrimaryIndicatorName());
            assertEquals("季度", rows.get(0).getUpdateRule());
            assertEquals("季度", rows.get(1).getUpdateRule());
            assertEquals("在线填报", rows.get(1).getProvisionMode());
        } finally {
            workbook.close();
        }
    }

    @Test
    void parsesDownloadedResponsibilityCatalogWhenFixtureIsProvided() throws Exception {
        String fixture = System.getProperty("responsibility.fixture");
        Assumptions.assumeTrue(fixture != null && !fixture.trim().isEmpty());

        Path path = Paths.get(fixture);
        List<EcoResponsibilityImportRowReqVO> rows;
        try (java.io.InputStream input = Files.newInputStream(path)) {
            rows = parser.parse(input);
        }

        assertEquals(281, rows.size());
        assertEquals("经济态势", rows.get(0).getTopicName());
        assertEquals("市统计局", rows.get(0).getDeptName());
        assertEquals("宏观经济", rows.get(0).getPrimaryIndicatorName());
        assertEquals("季度", rows.get(0).getUpdateRule());
        assertEquals("市统计局", rows.get(1).getDeptName());
        assertEquals("宏观经济", rows.get(1).getPrimaryIndicatorName());
    }
}
