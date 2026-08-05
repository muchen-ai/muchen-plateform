-- 区域指标采集平台：责任清单与受控采集目录增量表。
-- 本脚本只创建新表，可重复执行，不删除或覆盖既有业务数据。
SET NAMES utf8mb4;
USE `muchen_platform`;

CREATE TABLE IF NOT EXISTS `eco_topic` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '专题编号',
  `tenant_id` bigint NOT NULL DEFAULT 0 COMMENT '租户编号',
  `code` varchar(64) NOT NULL COMMENT '专题编码',
  `name` varchar(128) NOT NULL COMMENT '专题名称',
  `description` varchar(500) DEFAULT NULL COMMENT '专题说明',
  `sort` int NOT NULL DEFAULT 0 COMMENT '排序',
  `status` tinyint NOT NULL DEFAULT 0 COMMENT '状态：0启用 1停用',
  `creator` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updater` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_eco_topic_tenant_code` (`tenant_id`,`code`),
  KEY `idx_eco_topic_status_sort` (`status`,`sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='指标专题';

CREATE TABLE IF NOT EXISTS `eco_data_responsibility` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '责任项编号',
  `tenant_id` bigint NOT NULL DEFAULT 0 COMMENT '租户编号',
  `topic_id` bigint NOT NULL COMMENT '专题编号',
  `dept_id` bigint NOT NULL COMMENT '系统部门编号',
  `source_dept_name` varchar(128) NOT NULL COMMENT '责任清单原部门名称',
  `primary_indicator_id` bigint DEFAULT NULL COMMENT '关联一级指标编号',
  `secondary_indicator_id` bigint DEFAULT NULL COMMENT '关联二级指标编号',
  `primary_indicator_name` varchar(128) NOT NULL COMMENT '一级指标名称快照',
  `secondary_indicator_name` varchar(128) DEFAULT NULL COMMENT '二级指标名称快照',
  `source_type` varchar(16) NOT NULL DEFAULT 'MANUAL' COMMENT '来源：MANUAL/API/FILE',
  `update_rule` varchar(128) DEFAULT NULL COMMENT '更新规则',
  `provision_mode` varchar(32) DEFAULT NULL COMMENT '提供方式',
  `config_status` varchar(32) NOT NULL DEFAULT 'PENDING_RULE' COMMENT '配置状态',
  `leader_name` varchar(64) DEFAULT NULL COMMENT '分管领导',
  `section_owner_name` varchar(64) DEFAULT NULL COMMENT '科室负责人',
  `staff_name` varchar(64) DEFAULT NULL COMMENT '经办人',
  `contact_phone` varchar(32) DEFAULT NULL COMMENT '联系电话',
  `last_reviewed_at` datetime DEFAULT NULL COMMENT '最近复核时间',
  `creator` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updater` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_eco_responsibility_identity` (`tenant_id`,`topic_id`,`dept_id`,`primary_indicator_name`,`secondary_indicator_name`),
  KEY `idx_eco_responsibility_dept_status` (`dept_id`,`config_status`),
  KEY `idx_eco_responsibility_source_type` (`source_type`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='数据责任项';

CREATE TABLE IF NOT EXISTS `eco_responsibility_frequency` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '频率配置编号',
  `tenant_id` bigint NOT NULL DEFAULT 0 COMMENT '租户编号',
  `responsibility_id` bigint NOT NULL COMMENT '责任项编号',
  `frequency` varchar(32) NOT NULL COMMENT '周期：月/季/年等',
  `trigger_mode` varchar(16) NOT NULL DEFAULT 'CALENDAR' COMMENT '触发方式',
  `deadline_offset_days` int NOT NULL DEFAULT 5 COMMENT '截止日偏移天数',
  `auto_generate` bit(1) NOT NULL DEFAULT b'1' COMMENT '是否自动生成任务',
  `status` tinyint NOT NULL DEFAULT 0 COMMENT '状态',
  `creator` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updater` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_eco_responsibility_frequency` (`tenant_id`,`responsibility_id`,`frequency`),
  KEY `idx_eco_frequency_status` (`status`,`auto_generate`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='责任项周期规则';

CREATE TABLE IF NOT EXISTS `eco_responsibility_import_batch` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '导入批次编号',
  `tenant_id` bigint NOT NULL DEFAULT 0 COMMENT '租户编号',
  `file_name` varchar(255) NOT NULL COMMENT '文件名',
  `file_sha256` varchar(64) NOT NULL COMMENT '文件 SHA-256',
  `status` varchar(16) NOT NULL DEFAULT 'PREVIEW' COMMENT '批次状态',
  `total_count` int NOT NULL DEFAULT 0 COMMENT '总行数',
  `valid_count` int NOT NULL DEFAULT 0 COMMENT '有效行数',
  `error_count` int NOT NULL DEFAULT 0 COMMENT '错误行数',
  `result_json` json DEFAULT NULL COMMENT '导入摘要',
  `creator` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updater` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_eco_import_batch_sha256` (`tenant_id`,`file_sha256`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='责任清单导入批次';

CREATE TABLE IF NOT EXISTS `eco_responsibility_import_row` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '导入行编号',
  `tenant_id` bigint NOT NULL DEFAULT 0 COMMENT '租户编号',
  `batch_id` bigint NOT NULL COMMENT '导入批次编号',
  `row_number` int NOT NULL COMMENT '源文件行号',
  `raw_json` json NOT NULL COMMENT '原始行数据',
  `normalized_json` json DEFAULT NULL COMMENT '标准化行数据',
  `row_status` varchar(16) NOT NULL DEFAULT 'VALID' COMMENT '行状态',
  `error_message` varchar(500) DEFAULT NULL COMMENT '错误原因',
  `topic_id` bigint DEFAULT NULL COMMENT '专题编号',
  `dept_id` bigint DEFAULT NULL COMMENT '系统部门编号',
  `responsibility_id` bigint DEFAULT NULL COMMENT '责任项编号',
  `creator` varchar(64) DEFAULT '' COMMENT '创建者',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updater` varchar(64) DEFAULT '' COMMENT '更新者',
  `update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  `deleted` bit(1) NOT NULL DEFAULT b'0' COMMENT '是否删除',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_eco_import_row_identity` (`tenant_id`,`batch_id`,`row_number`),
  KEY `idx_eco_import_row_status` (`batch_id`,`row_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='责任清单导入行';
