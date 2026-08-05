-- 区域指标采集平台标准身份与权限基线。
-- 账号、部门和历史业务数据由 tools/eco_migrate.py plan/apply/verify 导入；
-- 本脚本只负责可重复执行的角色状态与菜单权限，不保存任何密码或旧身份映射。
SET NAMES utf8mb4;
USE `muchen_platform`;

-- 首版只保留系统管理员和填报员两个业务角色；旧角色不再参与授权。
UPDATE `system_role`
SET `status` = 1, `updater` = 'eco-migration'
WHERE `code` IN ('deptAdmin', 'dept_admin', 'unassigned');

-- 角色存在时补齐名称、权限范围；不存在时创建标准角色。
INSERT INTO `system_role`
  (`id`, `name`, `code`, `sort`, `data_scope`, `data_scope_dept_ids`, `status`, `type`, `remark`, `creator`, `updater`, `tenant_id`)
VALUES
  (1, '系统管理员', 'super_admin', 1, 1, '', 0, 1, '区域指标采集平台系统管理员', 'eco-migration', 'eco-migration', 1),
  (2, '填报员', 'reporter', 2, 3, '', 0, 1, '区域指标采集平台填报账号', 'eco-migration', 'eco-migration', 1)
ON DUPLICATE KEY UPDATE
  `name` = VALUES(`name`), `sort` = VALUES(`sort`), `data_scope` = VALUES(`data_scope`),
  `status` = VALUES(`status`), `remark` = VALUES(`remark`), `updater` = VALUES(`updater`);

-- 一级菜单：区域指标填报。子菜单只承载页面，按钮权限用于后端接口校验。
INSERT INTO `system_menu`
  (`name`, `permission`, `type`, `sort`, `parent_id`, `path`, `icon`, `component`, `component_name`, `status`, `visible`, `keep_alive`, `always_show`, `creator`, `updater`)
SELECT '区域指标填报', '', 1, 40, 0, 'eco', 'ep:data-analysis', 'eco/index', 'EcoReporting', 0, b'1', b'1', b'1', 'eco-migration', 'eco-migration'
WHERE NOT EXISTS (SELECT 1 FROM `system_menu` WHERE `name` = '区域指标填报' AND `type` = 1 AND `deleted` = b'0');
SET @eco_root_id = (SELECT `id` FROM `system_menu` WHERE `name` = '区域指标填报' AND `type` = 1 AND `deleted` = b'0' ORDER BY `id` LIMIT 1);
-- 兼容已执行过旧脚本的数据库：一级路由必须使用绝对路径，否则前端动态路由注册会失败。
UPDATE `system_menu`
SET `path` = '/eco', `updater` = 'eco-migration'
WHERE `id` = @eco_root_id AND `path` <> '/eco';

INSERT INTO `system_menu`
  (`name`, `permission`, `type`, `sort`, `parent_id`, `path`, `icon`, `component`, `component_name`, `status`, `visible`, `keep_alive`, `always_show`, `creator`, `updater`)
SELECT menu_name, '', 1, menu_sort, @eco_root_id, menu_path, menu_icon, menu_component, menu_component_name, 0, b'1', b'1', b'1', 'eco-migration', 'eco-migration'
FROM (
  SELECT '指标管理' menu_name, 10 menu_sort, 'indicator' menu_path, 'ep:trend-charts' menu_icon, 'eco/indicator/index' menu_component, 'EcoIndicator' menu_component_name
  UNION ALL SELECT '责任清单', 15, 'responsibility', 'ep:list', 'eco/responsibility/index', 'EcoResponsibility'
  UNION ALL SELECT '采集计划', 17, 'collection-plan', 'ep:calendar', 'eco/collection-plan/index', 'EcoCollectionPlan'
  UNION ALL SELECT '报表管理', 20, 'template', 'ep:document', 'eco/template/index', 'EcoTemplate'
  UNION ALL SELECT '任务下发', 30, 'task', 'ep:promotion', 'eco/task/index', 'EcoTask'
  UNION ALL SELECT '我的填报', 40, 'my-report', 'ep:edit-pen', 'eco/report/index', 'EcoReport'
  UNION ALL SELECT '汇总导出', 50, 'summary', 'ep:data-analysis', 'eco/summary/index', 'EcoSummary'
  UNION ALL SELECT '数据看板', 60, 'dashboard', 'ep:pie-chart', 'eco/dashboard/index', 'EcoDashboard'
  UNION ALL SELECT 'MCP 管理', 70, 'mcp', 'ep:connection', 'eco/mcp/index', 'EcoMcp'
) menu
WHERE NOT EXISTS (
  SELECT 1 FROM `system_menu` existing
  WHERE existing.`parent_id` = @eco_root_id AND existing.`name` = menu.menu_name AND existing.`deleted` = b'0'
);

-- 页面按钮权限。按钮菜单不展示在导航中，但由 @ss.hasPermission 统一校验。
INSERT INTO `system_menu`
  (`name`, `permission`, `type`, `sort`, `parent_id`, `path`, `icon`, `component`, `status`, `visible`, `keep_alive`, `always_show`, `creator`, `updater`)
SELECT item_name, item_permission, 3, item_sort,
       (SELECT `id` FROM `system_menu` WHERE `parent_id` = @eco_root_id AND `name` = parent_name AND `deleted` = b'0' ORDER BY `id` LIMIT 1),
       '', '#', NULL, 0, b'0', b'0', b'0', 'eco-migration', 'eco-migration'
FROM (
  SELECT '指标查询' item_name, 'eco:indicator:query' item_permission, 1 item_sort, '指标管理' parent_name
  UNION ALL SELECT '指标新建', 'eco:indicator:create', 2, '指标管理'
  UNION ALL SELECT '指标修改', 'eco:indicator:update', 3, '指标管理'
  UNION ALL SELECT '指标删除', 'eco:indicator:delete', 4, '指标管理'
  UNION ALL SELECT '指标导入', 'eco:indicator:import', 5, '指标管理'
  UNION ALL SELECT '责任清单查询', 'eco:responsibility:query', 1, '责任清单'
  UNION ALL SELECT '责任清单导入', 'eco:responsibility:import', 2, '责任清单'
  UNION ALL SELECT '采集计划查询', 'eco:collection-plan:query', 1, '采集计划'
  UNION ALL SELECT '采集计划维护', 'eco:collection-plan:manage', 2, '采集计划'
  UNION ALL SELECT '采集计划生成任务', 'eco:collection-plan:generate', 3, '采集计划'
  UNION ALL SELECT '模板查询', 'eco:template:query', 1, '报表管理'
  UNION ALL SELECT '模板维护', 'eco:template:create', 2, '报表管理'
  UNION ALL SELECT '模板修改', 'eco:template:update', 3, '报表管理'
  UNION ALL SELECT '模板删除', 'eco:template:delete', 4, '报表管理'
  UNION ALL SELECT '模板复制', 'eco:template:copy', 5, '报表管理'
  UNION ALL SELECT '任务查询', 'eco:task:query', 1, '任务下发'
  UNION ALL SELECT '任务管理', 'eco:task:manage', 2, '任务下发'
  UNION ALL SELECT '任务审核', 'eco:task:review', 3, '任务下发'
  UNION ALL SELECT '填报查询', 'eco:report:query', 1, '我的填报'
  UNION ALL SELECT '填报保存', 'eco:report:save', 2, '我的填报'
  UNION ALL SELECT '填报提交', 'eco:report:submit', 3, '我的填报'
  UNION ALL SELECT '附件操作', 'eco:report:attachment', 4, '我的填报'
  UNION ALL SELECT '汇总查询', 'eco:summary:query', 1, '汇总导出'
  UNION ALL SELECT '汇总计算', 'eco:summary:recompute', 2, '汇总导出'
  UNION ALL SELECT '汇总导出', 'eco:summary:export', 3, '汇总导出'
  UNION ALL SELECT '看板查询', 'eco:dashboard:query', 1, '数据看板'
  UNION ALL SELECT 'MCP 管理', 'eco:mcp:manage', 1, 'MCP 管理'
) item
WHERE NOT EXISTS (SELECT 1 FROM `system_menu` existing WHERE existing.`permission` = item.item_permission AND existing.`deleted` = b'0');

-- 移动端使用同一用户和 Token，仅额外授予受控的移动业务权限点。
INSERT INTO `system_menu`
  (`name`, `permission`, `type`, `sort`, `parent_id`, `path`, `icon`, `component`, `status`, `visible`, `keep_alive`, `always_show`, `creator`, `updater`)
SELECT item_name, item_permission, 3, item_sort, @eco_root_id, '', '#', NULL, 0, b'0', b'0', b'0', 'eco-migration', 'eco-migration'
FROM (
  SELECT '移动端查询' item_name, 'eco:mobile:query' item_permission, 80 item_sort
  UNION ALL SELECT '移动端保存', 'eco:mobile:save', 81
  UNION ALL SELECT '移动端提交', 'eco:mobile:submit', 82
  UNION ALL SELECT '移动端附件', 'eco:mobile:attachment', 83
) item
WHERE NOT EXISTS (SELECT 1 FROM `system_menu` existing WHERE existing.`permission` = item.item_permission AND existing.`deleted` = b'0');

-- 系统管理员可访问全部 eco 菜单；填报员只看到我的填报和移动端权限。
INSERT INTO `system_role_menu` (`role_id`, `menu_id`, `creator`, `updater`, `tenant_id`)
SELECT role.id, menu.id, 'eco-migration', 'eco-migration', role.tenant_id
FROM `system_role` role
JOIN `system_menu` menu ON menu.`deleted` = b'0'
WHERE role.`code` = 'super_admin'
  AND (menu.`id` = @eco_root_id OR menu.`parent_id` = @eco_root_id
       OR menu.`permission` LIKE 'eco:%')
  AND NOT EXISTS (SELECT 1 FROM `system_role_menu` link WHERE link.`role_id` = role.`id` AND link.`menu_id` = menu.`id` AND link.`deleted` = b'0');

INSERT INTO `system_role_menu` (`role_id`, `menu_id`, `creator`, `updater`, `tenant_id`)
SELECT role.id, menu.id, 'eco-migration', 'eco-migration', role.tenant_id
FROM `system_role` role
JOIN `system_menu` menu ON menu.`deleted` = b'0'
WHERE role.`code` = 'reporter'
  AND (menu.`name` = '我的填报' OR menu.`permission` IN ('eco:report:query', 'eco:report:save', 'eco:report:submit', 'eco:report:attachment', 'eco:mobile:query', 'eco:mobile:save', 'eco:mobile:submit', 'eco:mobile:attachment'))
  AND NOT EXISTS (SELECT 1 FROM `system_role_menu` link WHERE link.`role_id` = role.`id` AND link.`menu_id` = menu.`id` AND link.`deleted` = b'0');
