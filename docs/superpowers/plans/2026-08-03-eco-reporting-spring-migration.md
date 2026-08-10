# 区域指标采集平台业务迁移 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 将现有 Hami 宏观经济指标管理、模板、任务、填报、附件、汇总和移动端看数能力迁入 `muchen-server + muchen-admin-front + muchen-app`，形成可登录、可授权、可填报、可汇总、可演示的完整闭环。

**Architecture:** `muchen-server` 新增单体业务模块 `yudao-module-eco-reporting`，只复用标准平台的用户、部门、角色、菜单、文件和日志能力，业务数据落入 `eco_*` 表。管理端和小程序/H5 都使用 `system_user` 登录态并调用 `/admin-api`；小程序仅调用受限的 `/admin-api/eco/mobile/**` 子集。NestJS 在新链路验收前保持只读备份，验收后下线，不建设长期双写、第二套会员身份或兼容层。

**Tech Stack:** Java 8、Spring Boot 2.7、MyBatis-Plus、MySQL 8、Vue 3 + Element Plus、uni-app Vue 3、Vitest、Playwright。

---

## 1. 当前基线与边界

### 1.1 已确认的真实状态

- `muchen-server` 当前只有 `system / infra / member / app` 四个业务模块，没有宏观填报模块。
- `muchen-admin-front` 当前没有指标、模板、任务、填报、汇总页面，所以后台菜单中看不到“区域指标填报”不是权限问题。
- `muchen-app` 已有总览、指标、预警、专题、任务和填报原型页面，但数据主要来自 Mock，不能视为业务迁移完成。
- 标准平台角色已收敛为：`系统管理员(super_admin)`、`填报员(reporter)`；填报员数据范围为本部门。

### 1.2 本计划明确包含

1. 指标管理：树、分页、详情、增删改、模板下载、导入预览、导入确认。
2. 报表模板：查询、详情、增删改、复制、字段配置、汇总规则。
3. 任务管理：任务下发、部门选择、字段快照、截止时间、撤销、退回、审核接收。
4. 填报业务：我的任务、草稿、提交、填报说明、参与人、附件。
5. 汇总分析：批次、明细、聚合、重算、缺报部门、Excel 导出。
6. 看板与移动端：总览、指标、预警、部门专题、数据简报、任务填报。
7. 组织与历史数据：复用标准平台部门，迁入 6 名正式用户和旧业务数据。
8. MCP 管理：仅状态、启动、停止三个固定动作，只有系统管理员可操作。

### 1.3 本计划明确不包含

- 不迁移 Hami 本地用户、角色、菜单、字典、配置和日志表。
- 不迁移旧 SSO、WeKnora、Langflow、Casdoor、OIDC 或自动建号逻辑。
- 不接入大模型、Text2SQL、OCR 识别、AI 报告生成或新的 MCP 工具。
- 不新增审批流引擎、消息中心、短信网关、复杂任务编排或数据库双写。
- 不重新设计已确认的小程序视觉稿；本阶段只替换数据层并补齐真实交互。

## 2. 目标结构与职责

```text
muchen-server/
└── yudao-module-eco-reporting/
    └── src/main/java/cn/iocoder/yudao/module/eco/
        ├── controller/admin/       管理端接口
        │   └── mobile/             小程序/H5 受限接口（仍使用系统用户）
        ├── controller/*/vo/        DTO 校验与响应对象
        ├── service/access/         统一角色与部门访问边界
        ├── service/indicator/      指标业务
        ├── service/template/       模板业务
        ├── service/task/           任务业务
        ├── service/report/         填报与附件业务
        ├── service/summary/        汇总与导出业务
        ├── service/dashboard/      Web/移动端聚合查询
        ├── service/migration/      plan/apply/verify 一次性迁移
        ├── service/mcp/            固定 MCP 服务控制
        ├── dal/dataobject/         eco_* 数据对象
        ├── dal/mysql/              MyBatis Mapper
        └── enums/                  状态、频率、汇总规则、错误码

muchen-admin-front/src/
├── api/eco/                         所有管理端请求
└── views/eco/
    ├── indicator/                   指标管理
    ├── template/                    报表管理
    ├── task/                        任务下发
    ├── report/                      我的填报
    ├── summary/                     汇总导出
    └── mcp/                         MCP 状态

muchen-app/
├── sheep/api/region/mobile.js       看数接口
├── sheep/api/region/report.js       任务、填报、附件接口
└── pages/region/                    保留现有页面，只替换 Mock 数据源
```

## 3. 数据模型

所有业务 DO 继承 `TenantBaseDO`，自动包含 `tenant_id、creator、create_time、updater、update_time、deleted`。所有外部 ID 使用 `Long`；不在运行时数据库保留旧 ID 映射表。

| 表 | 关键字段 | 唯一约束/索引 |
|---|---|---|
| `eco_indicator` | `parent_id,name,code,level,unit,data_type,dept_id,min_value,max_value,sort,status` | `(tenant_id,code)` 唯一；`dept_id,parent_id` 索引 |
| `eco_report_template` | `issuing_dept_id,name,frequency,aggregate_enabled,status,description,remark` | `(tenant_id,name,frequency,issuing_dept_id)` 唯一 |
| `eco_template_field` | `template_id,indicator_id,aggregate_rule,aggregate_fixed_value,sort,required` | `(tenant_id,template_id,indicator_id)` 唯一 |
| `eco_report_task` | `template_id,dept_id,frequency,period_value,status,deadline,submitted_at,submitted_by,accepted_at,accepted_by,description,reporter_note,return_reason,reporter_name,auditor_name` | `(tenant_id,template_id,dept_id,period_value)` 唯一 |
| `eco_task_field` | `task_id,indicator_name,indicator_code,unit,data_type,indicator_dept_id,min_value,max_value,data_source,sort,required` | `(tenant_id,task_id,indicator_code)` 唯一 |
| `eco_report_data` | `task_id,task_field_id,value,forecast_value,note,filled_by,filled_at` | `(tenant_id,task_id,task_field_id)` 唯一 |
| `eco_report_attachment` | `task_id,file_id,file_name,file_size,file_type,uploaded_by,uploaded_at` | `task_id,file_id` 索引 |
| `eco_summary_result` | `template_id,frequency,period_value,indicator_code,indicator_name,unit,aggregate_rule,value,filled_count,total_count,missing_depts,computed_at,computed_by` | `(tenant_id,template_id,period_value,indicator_code)` 唯一 |

任务状态只保留以下状态，不引入工作流引擎：

```java
public enum EcoTaskStatusEnum {
    PENDING,   // 已下发，尚未保存
    DRAFT,     // 已保存草稿
    SUBMITTED, // 已提交，等待管理员处理
    REVIEWING, // 管理员已接收
    RETURNED,  // 已退回，可重新填写
    COMPLETED, // 审核完成
    REVOKED    // 管理员撤销
}
```

允许的状态转换固定为：

```text
PENDING -> DRAFT -> SUBMITTED -> REVIEWING -> COMPLETED
RETURNED -> DRAFT -> SUBMITTED
SUBMITTED/REVIEWING -> RETURNED
PENDING/DRAFT/SUBMITTED -> REVOKED
```

## 4. 权限模型

| 能力 | 系统管理员 | 填报员 |
|---|---:|---:|
| 指标、模板维护 | 允许 | 禁止 |
| 任务下发、截止时间、撤销 | 允许 | 禁止 |
| 查看所有部门任务 | 允许 | 禁止 |
| 查看本部门任务 | 允许 | 允许 |
| 保存草稿、上传附件、提交 | 允许 | 仅本部门 |
| 退回、审核、汇总、导出 | 允许 | 禁止 |
| Web/移动端看板 | 允许 | 仅本部门填报信息 |
| MCP 启停 | 允许 | 禁止 |

统一访问边界由一个服务负责，Controller 不重复判断：

```java
public interface EcoAccessService {
    boolean isSystemAdmin(Long userId);
    Long getUserDeptId(Long userId);
    void requireSystemAdmin(Long userId);
    void requireTaskReadable(Long userId, EcoReportTaskDO task);
    void requireTaskWritable(Long userId, EcoReportTaskDO task);
}
```

实现使用 `PermissionApi.hasAnyRoles(userId, "super_admin")` 和 `AdminUserApi.getUser(userId).getDeptId()`；任何客户端传入的 `userId、role、deptScope` 均忽略。

## 5. 固定接口契约

### 5.1 管理端 `/admin-api/eco/**`

| 方法 | 路径 | 权限标识 |
|---|---|---|
| GET | `/eco/indicator/tree`、`/page`、`/get` | `eco:indicator:query` |
| POST/PUT/DELETE | `/eco/indicator/create`、`/update`、`/delete` | `eco:indicator:create/update/delete` |
| GET/POST | `/eco/indicator/import-template`、`/import-preview`、`/import-confirm` | `eco:indicator:import` |
| GET | `/eco/template/page`、`/get`、`/field/list` | `eco:template:query` |
| POST/PUT/DELETE | `/eco/template/create`、`/update`、`/copy`、`/delete`、字段增删改 | `eco:template:create/update/delete` |
| GET | `/eco/task/page`、`/get` | `eco:task:query` |
| POST/PUT | `/eco/task/dispatch`、`/update-deadline`、`/return`、`/accept`、`/cancel-accept`、`/complete`、`/revoke` | `eco:task:manage` |
| GET/POST | `/eco/report/my-task-page`、`/get`、`/save`、`/submit` | `eco:report:query/save/submit` |
| POST/GET/DELETE | `/eco/report/attachment/upload`、`/list`、`/download`、`/delete` | `eco:report:attachment` |
| GET/POST | `/eco/summary/page`、`/detail`、`/aggregate`、`/recompute`、`/export-excel` | `eco:summary:query/recompute/export` |
| GET | `/eco/dashboard/get` | `eco:dashboard:query` |
| GET/POST | `/eco/mcp/status`、`/start`、`/stop` | `eco:mcp:manage` |

所有 JSON 响应复用 `CommonResult<T>` 和 `PageResult<T>`；下载接口使用标准 `HttpServletResponse`，不返回 Base64。

### 5.2 小程序/H5 `/admin-api/eco/mobile/**`

小程序不使用 `member_user`。登录、刷新和当前用户分别复用 `/admin-api/system/auth/login`、`/admin-api/system/auth/refresh-token`、`/admin-api/system/user/profile/get`；登录后仅允许 `super_admin` 或 `reporter`。这样 Web 管理端和小程序共享同一用户、部门、角色和 Token 体系。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/eco/mobile/overview?periodValue=2026-06` | 核心指标、趋势、风险、专题、填报质量 |
| GET | `/eco/mobile/indicator/page`、`/eco/mobile/indicator/get` | 指标列表与详情 |
| GET | `/eco/mobile/alert/page`、`/eco/mobile/alert/get` | 基于阈值和任务状态派生预警 |
| GET | `/eco/mobile/department/list`、`/eco/mobile/department/get` | 部门专题与填报进度 |
| GET | `/eco/mobile/brief` | 规则化数据简报，不标注 AI 生成 |
| GET | `/eco/mobile/report/my-task-page`、`/eco/mobile/report/get` | 当前用户本部门任务 |
| POST | `/eco/mobile/report/save`、`/eco/mobile/report/submit` | 草稿和提交 |
| POST/GET/DELETE | `/eco/mobile/report/attachment/upload`、`/list`、`/delete` | 附件操作 |

## 6. 分阶段实施任务

### Task 1：建立业务模块与数据库基线

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/pom.xml`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/package-info.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/enums/ErrorCodeConstants.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/enums/EcoTaskStatusEnum.java`
- Create: `muchen-server/sql/mysql/eco_reporting.sql`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/EcoModuleSmokeTest.java`
- Modify: `muchen-server/pom.xml`
- Modify: `muchen-server/yudao-server/pom.xml`
- Modify: `docker-compose.local.yml`

- [ ] **Step 1: 写失败的模块装配测试**

```java
class EcoModuleSmokeTest {
    @Test
    void shouldExposeOnlySupportedTaskStatuses() {
        assertEquals(Arrays.asList("PENDING", "DRAFT", "SUBMITTED", "REVIEWING",
                        "RETURNED", "COMPLETED", "REVOKED"),
                Arrays.stream(EcoTaskStatusEnum.values()).map(Enum::name).collect(Collectors.toList()));
    }
}
```

- [ ] **Step 2: 验证 RED**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoModuleSmokeTest test`

Expected: FAIL，`EcoTaskStatusEnum` 尚不存在。

- [ ] **Step 3: 新增 Maven 模块并创建 8 张 `eco_*` 表**

模块依赖限定为：

```xml
<dependency>
    <groupId>cn.iocoder.boot</groupId>
    <artifactId>yudao-module-system</artifactId>
    <version>${revision}</version>
</dependency>
<dependency>
    <groupId>cn.iocoder.boot</groupId>
    <artifactId>yudao-module-infra</artifactId>
    <version>${revision}</version>
</dependency>
<dependency>
    <groupId>cn.iocoder.boot</groupId>
    <artifactId>yudao-spring-boot-starter-security</artifactId>
</dependency>
<dependency>
    <groupId>cn.iocoder.boot</groupId>
    <artifactId>yudao-spring-boot-starter-test</artifactId>
    <scope>test</scope>
</dependency>
```

`eco_reporting.sql` 必须可重复检查，不自动删除旧表；新环境通过 Docker 初始化挂载，已有环境显式执行一次。

- [ ] **Step 4: 运行模块测试与数据库结构校验**

Run: `mvn -pl yudao-module-eco-reporting -am test`

Run: `docker exec -e MYSQL_PWD="$MYSQL_ROOT_PASSWORD" muchen-mysql mysql -uroot -N -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema='muchen_platform' AND table_name LIKE 'eco_%';"`

Expected: Maven PASS；表数量为 `8`。

- [ ] **Step 5: 最小提交**

```bash
git add muchen-server/pom.xml muchen-server/yudao-server/pom.xml \
  muchen-server/yudao-module-eco-reporting muchen-server/sql/mysql/eco_reporting.sql \
  docker-compose.local.yml
git commit -m "feat: add eco reporting spring module and schema"
```

### Task 2：接入标准用户、部门、角色和菜单

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/access/EcoAccessService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/access/EcoAccessServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/access/EcoAccessServiceImplTest.java`
- Create: `muchen-server/sql/mysql/eco_reporting_menu.sql`
- Create: `muchen-server/sql/mysql/eco_reporting_identity.sql`

- [ ] **Step 1: 写角色与部门边界失败测试**

必须覆盖：系统管理员跨部门成功、填报员本部门成功、填报员跨部门失败、无部门用户失败、禁用用户失败。

```java
assertDoesNotThrow(() -> accessService.requireTaskWritable(adminId, otherDeptTask));
assertDoesNotThrow(() -> accessService.requireTaskWritable(reporterId, ownDeptTask));
assertServiceException(() -> accessService.requireTaskWritable(reporterId, otherDeptTask),
        ECO_TASK_ACCESS_DENIED);
```

- [ ] **Step 2: 实现统一访问服务**

`EcoAccessServiceImpl` 只依赖 `PermissionApi` 与 `AdminUserApi`，Controller 和 Mapper 不自行解释角色。

- [ ] **Step 3: 创建一级菜单和权限按钮**

一级菜单固定为“区域指标填报”，子菜单固定为：指标管理、报表管理、任务下发、我的填报、汇总导出、数据看板、MCP 管理。系统管理员拥有全部菜单；填报员只拥有“我的填报”。另外创建不在 Web 菜单显示的 `eco:mobile:query/save/submit/attachment` 权限点，分别赋给两个角色，供小程序接口使用。

- [ ] **Step 4: 迁入 6 名账号**

```text
xinxingAdmin -> 系统管理员
cwjqqj       -> 填报员（统计局）
hxycwcl      -> 填报员（文联）
sljzyy       -> 填报员（水利局）
xzzju-xxy    -> 填报员（住建局）
ybjlz        -> 填报员（医疗保障局）
```

密码只复制原 BCrypt 哈希；SQL、日志和计划文档不得出现明文密码。部门按名称幂等插入，用户按用户名幂等更新，不创建部门管理员角色。全部数据写入由 `ECO_TARGET_TENANT_ID` 指定的同一租户，小程序请求继续发送脚手架现有 `tenant-id` 请求头。

- [ ] **Step 5: 验证权限并提交**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoAccessServiceImplTest test`

Expected: PASS；角色 API 只返回 `系统管理员、填报员`；填报员无管理菜单。

Commit: `feat: integrate reporting identity and permissions`

### Task 3：指标管理闭环

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/indicator/EcoIndicatorDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/indicator/EcoIndicatorMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/indicator/EcoIndicatorService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/indicator/EcoIndicatorServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/indicator/AdminEcoIndicatorController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/indicator/vo/EcoIndicatorPageReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/indicator/vo/EcoIndicatorSaveReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/indicator/vo/EcoIndicatorRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/indicator/vo/EcoIndicatorImportPreviewReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/indicator/vo/EcoIndicatorImportPreviewRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/indicator/EcoIndicatorServiceImplTest.java`
- Create: `muchen-admin-front/src/api/eco/indicator/index.ts`
- Create: `muchen-admin-front/src/views/eco/indicator/index.vue`
- Create: `muchen-admin-front/src/views/eco/indicator/IndicatorForm.vue`
- Create: `muchen-admin-front/src/views/eco/indicator/IndicatorImportForm.vue`
- Modify: `muchen-admin-front/package.json`
- Create: `muchen-admin-front/playwright.config.ts`
- Create: `muchen-admin-front/e2e/eco/auth.setup.ts`
- Create: `muchen-admin-front/e2e/eco/indicator.spec.ts`

- [ ] **Step 1: 写失败测试**

覆盖编码唯一、父指标存在、部门存在、最小值不大于最大值、含子节点禁止删除、导入错误行号、有效导入幂等性。

- [ ] **Step 2: 实现 Mapper、Service、Controller**

输入校验固定为：`code` 仅允许 `[A-Za-z0-9_-]{1,64}`；数值型指标才允许阈值；部门来自 `system_dept`；删除使用软删除。

- [ ] **Step 3: 按标准组件实现管理页**

使用现有 `ContentWrap、el-form、el-table、Pagination、Dialog`；不增加 UI 框架。页面必须完成查询、树形列表、新增、编辑、删除、模板下载、导入预览、确认导入。

- [ ] **Step 4: 建立一次性的管理端 Playwright 基线**

只在本任务增加 `@playwright/test`、本地管理端 `baseURL`、系统管理员登录态初始化和截图输出目录；后续管理页面复用这套配置，不再重复搭建测试框架。账号和密码只从 `ECO_E2E_ADMIN_USERNAME/ECO_E2E_ADMIN_PASSWORD` 读取。

- [ ] **Step 5: 自动化与视觉验收**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoIndicatorServiceImplTest test`

Run: `cd muchen-admin-front && pnpm build:local && pnpm exec playwright test e2e/eco/indicator.spec.ts`

Expected: 指标增删改与导入通过；系统管理员可操作；填报员访问返回 403；页面无横向溢出和空白态。

- [ ] **Step 6: 最小提交**

Commit: `feat: add indicator management workflow`

### Task 4：报表模板闭环

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/template/EcoReportTemplateDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/template/EcoTemplateFieldDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/template/EcoReportTemplateMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/template/EcoTemplateFieldMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/template/EcoTemplateService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/template/EcoTemplateServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/template/AdminEcoTemplateController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/template/vo/EcoTemplatePageReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/template/vo/EcoTemplateSaveReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/template/vo/EcoTemplateRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/template/vo/EcoTemplateFieldSaveReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/template/EcoTemplateServiceImplTest.java`
- Create: `muchen-admin-front/src/api/eco/template/index.ts`
- Create: `muchen-admin-front/src/views/eco/template/index.vue`
- Create: `muchen-admin-front/src/views/eco/template/TemplateForm.vue`
- Create: `muchen-admin-front/src/views/eco/template/TemplateFieldEditor.vue`
- Create: `muchen-admin-front/e2e/eco/template.spec.ts`

- [ ] **Step 1: 写失败测试**

覆盖同部门同频率模板重名、重复指标字段、字段顺序、必填字段、汇总规则合法性、复制模板、已有任务模板禁止物理删除。

- [ ] **Step 2: 实现模板与字段事务**

创建、更新、复制模板必须使用 `@Transactional`；字段集合一次提交时先校验再写入，禁止部分成功。

- [ ] **Step 3: 实现模板管理页面**

字段编辑器只提供现有业务需要的 `SUM、AVG、MAX、MIN、FIXED` 五类规则；不增加公式设计器。

- [ ] **Step 4: 测试、视觉验收、提交**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoTemplateServiceImplTest test`

Run: `cd muchen-admin-front && pnpm build:local && pnpm exec playwright test e2e/eco/template.spec.ts`

Commit: `feat: add report template management`

### Task 5：任务下发与审核管理闭环

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/task/EcoReportTaskDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/task/EcoTaskFieldDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/task/EcoReportTaskMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/task/EcoTaskFieldMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/task/EcoTaskService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/task/EcoTaskServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/task/AdminEcoTaskController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/task/vo/EcoTaskPageReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/task/vo/EcoTaskDispatchReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/task/vo/EcoTaskUpdateDeadlineReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/task/vo/EcoTaskReturnReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/task/vo/EcoTaskRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/task/EcoTaskServiceImplTest.java`
- Create: `muchen-admin-front/src/api/eco/task/index.ts`
- Create: `muchen-admin-front/src/views/eco/task/index.vue`
- Create: `muchen-admin-front/src/views/eco/task/TaskDispatchForm.vue`
- Create: `muchen-admin-front/src/views/eco/task/TaskDetail.vue`
- Create: `muchen-admin-front/e2e/eco/task.spec.ts`

- [ ] **Step 1: 写状态机和权限失败测试**

覆盖重复下发、空部门、过期截止时间、模板字段快照、非法状态转换、跨部门访问、退回原因必填、撤销后不可提交。

- [ ] **Step 2: 实现任务下发事务**

每个目标部门创建一条任务并复制模板字段为任务字段快照；模板后续编辑不影响已下发任务。

- [ ] **Step 3: 实现管理页面**

任务页只提供筛选、详情、下发、调整截止时间、接收/取消接收、退回、完成和撤销，不增加流程设计器。

- [ ] **Step 4: 测试、视觉验收、提交**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoTaskServiceImplTest test`

Run: `cd muchen-admin-front && pnpm build:local && pnpm exec playwright test e2e/eco/task.spec.ts`

Commit: `feat: add reporting task lifecycle`

### Task 6：我的填报、附件和提交闭环

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/report/EcoReportDataDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/report/EcoReportAttachmentDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/report/EcoReportDataMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/report/EcoReportAttachmentMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/report/EcoReportService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/report/EcoReportServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/report/EcoReportAttachmentService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/report/EcoReportAttachmentServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/report/AdminEcoReportController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/report/MobileEcoReportController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/report/vo/EcoMyTaskPageReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/report/vo/EcoReportSaveReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/report/vo/EcoReportSubmitReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/report/vo/EcoReportRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/report/vo/EcoAttachmentRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/report/EcoReportServiceImplTest.java`
- Create: `muchen-admin-front/src/api/eco/report/index.ts`
- Create: `muchen-admin-front/src/views/eco/report/index.vue`
- Create: `muchen-admin-front/src/views/eco/report/ReportForm.vue`
- Create: `muchen-admin-front/e2e/eco/report.spec.ts`

- [ ] **Step 1: 写失败测试**

覆盖本部门隔离、必填校验、数值范围、草稿幂等、提交后禁止修改、退回后可修改、附件任务归属、附件类型/大小、越权下载。

- [ ] **Step 2: 实现草稿与提交事务**

保存采用 `(task_id,task_field_id)` 幂等更新；提交前在同一事务中重新读取任务状态和全部必填字段，校验成功后更新 `submitted_at/submitted_by/status`。

- [ ] **Step 3: 复用标准文件能力**

上传文件先走 `infra` 文件服务，`eco_report_attachment.file_id` 只保存标准文件编号；下载前必须先通过任务访问校验。

- [ ] **Step 4: 管理端 E2E 与提交**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoReportServiceImplTest test`

Run: `cd muchen-admin-front && pnpm build:local && pnpm exec playwright test e2e/eco/report.spec.ts`

Commit: `feat: add department reporting and attachments`

### Task 7：汇总、导出和看板闭环

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/dataobject/summary/EcoSummaryResultDO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/dal/mysql/summary/EcoSummaryResultMapper.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/summary/EcoSummaryService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/summary/EcoSummaryServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/summary/EcoSummaryExportService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/dashboard/EcoDashboardService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/dashboard/EcoDashboardServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/summary/AdminEcoSummaryController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/summary/vo/EcoSummaryPageReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/summary/vo/EcoSummaryRecomputeReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/summary/vo/EcoSummaryRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/dashboard/AdminEcoDashboardController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/summary/EcoSummaryServiceImplTest.java`
- Create: `muchen-admin-front/src/api/eco/summary/index.ts`
- Create: `muchen-admin-front/src/views/eco/summary/index.vue`
- Create: `muchen-admin-front/src/views/eco/dashboard/index.vue`
- Create: `muchen-admin-front/e2e/eco/summary.spec.ts`

- [ ] **Step 1: 写汇总规则失败测试**

覆盖 SUM/AVG/MAX/MIN/FIXED、非数值输入、缺报部门、零记录、重复重算覆盖、未完成批次禁止正式导出。

- [ ] **Step 2: 实现汇总和 Excel 导出**

重算按模板、期次、指标使用唯一键覆盖，不追加重复行；导出列固定为指标编码、指标名称、单位、汇总值、已填部门数、应填部门数、缺报部门。

- [ ] **Step 3: 实现管理端汇总与看板**

看板只展示真实任务和汇总结果；无数据时展示标准空态，不填充前端伪造统计。

- [ ] **Step 4: 测试、视觉验收、提交**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoSummaryServiceImplTest test`

Run: `cd muchen-admin-front && pnpm build:local && pnpm exec playwright test e2e/eco/summary.spec.ts`

Commit: `feat: add reporting summary dashboard and export`

### Task 8：移动端接口与 Mock 切换

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/MobileEcoController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/vo/EcoMobilePeriodReqVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/vo/EcoMobileOverviewRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/vo/EcoMobileIndicatorRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/vo/EcoMobileAlertRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/vo/EcoMobileDepartmentRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mobile/vo/EcoMobileBriefRespVO.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/mobile/EcoMobileService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/mobile/EcoMobileServiceImpl.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/mobile/EcoMobileServiceImplTest.java`
- Modify: `muchen-app/sheep/api/region/mobile.js`
- Create: `muchen-app/sheep/api/region/report.js`
- Modify: `muchen-app/sheep/api/member/auth.js`
- Modify: `muchen-app/sheep/api/member/user.js`
- Delete: `muchen-app/sheep/api/member/hami-auth-adapter.js`
- Create: `muchen-app/region/auth/system-auth-adapter.js`
- Modify: `muchen-app/sheep/request/index.js`
- Modify: `muchen-app/pages/index/page.vue`
- Modify: `muchen-app/pages/region/indicators.vue`
- Modify: `muchen-app/pages/region/indicator-detail.vue`
- Modify: `muchen-app/pages/region/alerts.vue`
- Modify: `muchen-app/pages/region/alert-detail.vue`
- Modify: `muchen-app/pages/region/departments.vue`
- Modify: `muchen-app/pages/region/department-detail.vue`
- Modify: `muchen-app/pages/region/brief.vue`
- Modify: `muchen-app/pages/region/reporting-tasks.vue`
- Modify: `muchen-app/pages/region/reporting-form.vue`
- Test: `muchen-app/tests/region/*.test.js`
- Test: `muchen-app/e2e/visual/*.spec.ts`

- [ ] **Step 1: 写系统用户登录、接口映射与空态失败测试**

覆盖 Spring 登录响应归一化、刷新 Token、当前用户角色、期次格式、API 响应归一化、401 重新登录、403 无权限、空数组、网络失败、任务保存和提交状态映射。测试必须证明代码不再访问旧 `/auth/login`、`/auth/getUserInfo` 或 `/app-api`。

- [ ] **Step 2: 切换小程序为 Spring 系统用户登录**

账号密码登录改为 `/admin-api/system/auth/login`，刷新改为 `/admin-api/system/auth/refresh-token`，用户信息改为 `/admin-api/system/user/profile/get`。继续复用脚手架现有 `token`、`refresh-token` 和用户 Store，不建立新的会话存储。

- [ ] **Step 3: 实现移动端聚合接口**

首页、指标、预警、专题、简报均复用 `eco_*` Service；预警由指标阈值和逾期任务派生，不新建预警表。

- [ ] **Step 4: 页面从真实接口读取，Mock 仅保留演示开关**

环境变量固定为 `VITE_REGION_DEMO_MODE=true|false`；生产构建必须为 `false`。页面结构、图标、布局和已确认视觉稿不改。

- [ ] **Step 5: 执行单元、构建和逐页视觉测试**

Run: `cd muchen-app && pnpm test:unit`

Run: `cd muchen-app && pnpm build:h5 && pnpm build:mp-weixin && pnpm build:app-plus`

Run: `cd muchen-app && pnpm test:e2e:visual`

Expected: 现有原型视觉基线差异不因数据接入扩大；真实接口模式完成登录、看数、任务、填报和提交。

- [ ] **Step 6: 最小提交**

Commit: `feat: connect regional app to reporting services`

### Task 9：历史数据迁移与核对

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/migration/EcoMigrationCommand.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/migration/EcoMigrationService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/migration/EcoMigrationServiceTest.java`
- Create: `muchen-server/scripts/eco-migration/README.md`

- [ ] **Step 1: 先生成只读迁移计划**

`plan` 输出部门、6 用户、指标、模板、任务、任务字段、填报数据、附件、汇总结果的源数量、目标数量、冲突和 SHA-256 清单；不写目标库。

- [ ] **Step 2: 写幂等与中断恢复测试**

同一快照执行两次 `apply` 后目标行数不增加；任一表校验失败时事务回滚；附件复制失败不写附件元数据。

- [ ] **Step 3: 执行 `apply` 与 `verify`**

```bash
java -jar yudao-server.jar --eco.migration.mode=plan \
  --eco.migration.target-tenant-id="$ECO_TARGET_TENANT_ID" \
  --eco.migration.source-url="$ECO_LEGACY_JDBC_URL" \
  --eco.migration.source-user="$ECO_LEGACY_DB_USER" \
  --eco.migration.source-password="$ECO_LEGACY_DB_PASSWORD" \
  --eco.migration.attachment-root="$ECO_LEGACY_ATTACHMENT_ROOT"
java -jar yudao-server.jar --eco.migration.mode=apply \
  --eco.migration.target-tenant-id="$ECO_TARGET_TENANT_ID" \
  --eco.migration.source-url="$ECO_LEGACY_JDBC_URL" \
  --eco.migration.source-user="$ECO_LEGACY_DB_USER" \
  --eco.migration.source-password="$ECO_LEGACY_DB_PASSWORD" \
  --eco.migration.attachment-root="$ECO_LEGACY_ATTACHMENT_ROOT"
java -jar yudao-server.jar --eco.migration.mode=verify \
  --eco.migration.target-tenant-id="$ECO_TARGET_TENANT_ID" \
  --eco.migration.source-url="$ECO_LEGACY_JDBC_URL" \
  --eco.migration.source-user="$ECO_LEGACY_DB_USER" \
  --eco.migration.source-password="$ECO_LEGACY_DB_PASSWORD" \
  --eco.migration.attachment-root="$ECO_LEGACY_ATTACHMENT_ROOT"
```

源连接、目标连接和附件目录全部来自环境变量；日志不得打印密码、Token 或用户密码哈希。

- [ ] **Step 4: 抽样验收**

至少验证 6 个账号、5 个部门、10 个指标、1 个完整模板、3 个任务、5 条填报数据、3 个附件下载和全部汇总唯一键。

- [ ] **Step 5: 最小提交**

Commit: `feat: migrate reporting business data`

### Task 10：MCP 固定服务管理

**Files:**
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/mcp/EcoMcpClient.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/service/mcp/EcoMcpService.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/main/java/cn/iocoder/yudao/module/eco/controller/admin/mcp/AdminEcoMcpController.java`
- Create: `muchen-server/yudao-module-eco-reporting/src/test/java/cn/iocoder/yudao/module/eco/service/mcp/EcoMcpServiceTest.java`
- Create: `muchen-admin-front/src/api/eco/mcp/index.ts`
- Create: `muchen-admin-front/src/views/eco/mcp/index.vue`

- [ ] **Step 1: 写越权和内部地址滥用失败测试**

接口无 `url、token、command、path、serviceName` 请求参数；填报员返回 403；服务端只能访问配置中的固定 MCP 内网地址和 `status/start/stop` 三个路径。

- [ ] **Step 2: 实现固定内网管理客户端**

```java
HttpHeaders headers = new HttpHeaders();
headers.setBearerAuth(configuredServiceToken);
HttpEntity<Void> entity = new HttpEntity<>(headers);
return restTemplate.exchange(
        configuredInternalUrl + "/admin/" + action.getPath(),
        HttpMethod.POST, entity, EcoMcpStatusRespVO.class).getBody();
```

`action` 必须来自内部枚举，MCP 地址和服务 Token 只从环境变量读取，不允许浏览器覆盖，也不把 Token 返回前端。该方式与当前独立 MCP Docker 容器兼容，不挂载 Docker Socket。

- [ ] **Step 3: 测试并提交**

Run: `mvn -pl yudao-module-eco-reporting -am -Dtest=EcoMcpServiceTest test`

Commit: `feat: add controlled mcp service management`

### Task 11：全链路验收与 NestJS 下线

**Files:**
- Create: `muchen-server/docs/eco-reporting-cutover.md`
- Modify: deployment compose files only after acceptance
- Delete: NestJS/Hami runtime code only after backup restoration rehearsal and explicit deletion confirmation

- [ ] **Step 1: 执行后端全量测试**

Run: `cd muchen-server && mvn clean test`

Expected: 全部测试通过；新增模块行/分支覆盖率不低于 80%。

- [ ] **Step 2: 执行管理端和小程序构建**

Run: `cd muchen-admin-front && pnpm build:local`

Run: `cd muchen-app && pnpm test:unit && pnpm build:h5 && pnpm build:mp-weixin && pnpm build:app-plus`

- [ ] **Step 3: 执行 E2E 业务闭环**

固定流程：系统管理员登录 → 创建指标 → 创建模板 → 下发至水利局 → 水利局填报员登录 → 保存草稿 → 上传附件 → 提交 → 系统管理员接收 → 退回 → 再提交 → 完成 → 重算汇总 → 导出 Excel → 小程序查看专题和填报状态。

- [ ] **Step 4: 执行越权验证**

填报员访问其他部门任务、修改指标模板、下载其他部门附件、调用汇总重算和 MCP 管理均必须返回 403。

- [ ] **Step 5: 切换与回滚准备**

切换前备份旧数据库和附件并完成恢复演练。切换失败时只切回旧入口，不做反向覆盖；新库保留快照。连续验收通过后停止 NestJS 和 Hami 前端。

- [ ] **Step 6: 下线提交**

在再次获得删除确认后提交：`refactor: retire legacy hami application`

## 7. 每个最小提交的完成门槛

每个 Task 都必须同时满足：

1. 先有失败测试，再实现通过。
2. `git diff --check` 通过。
3. 只暂存本 Task 拥有的文件，不夹带当前工作区其他修改。
4. 后端接口有权限测试和非法参数测试。
5. 新增管理页面有浏览器 E2E；修改小程序页面有 430×932 视觉截图。
6. 不包含明文密码、Token、数据库连接串或本地绝对路径。
7. 用户可以从界面完成该 Task 对应闭环，不需要手工改数据库。

## 8. 计划自检结论

- 覆盖范围：指标、模板、任务、填报、附件、汇总、看板、移动端、组织用户、历史数据、MCP 和下线均有明确 Task。
- 权限一致：全计划只使用 `super_admin` 与 `reporter` 两个角色；不存在部门管理员角色。
- 身份一致：只复用 `system_user/system_dept/system_role/system_menu`，没有第二套身份表。
- 技术一致：Spring Boot、Vue 管理端和 uni-app 均沿用现有脚手架组件与返回结构。
- 范围受控：没有 SSO、AI、Text2SQL、OCR 后台、工作流引擎或长期兼容层。
- 数据安全：NestJS 只在完整验收和恢复演练后下线，删除操作需要再次确认。
