# muchen skill usage

## Purpose

`muchen` 模板平台供自定义 skill 或 agent 生成新的小程序业务项目。Skill 仓库只保存调用流程、约束和自动化脚本，不直接内置本模板源码。

模板仓：

```text
git@four.github.com:muchen-ai/muchen-plateform.git
```

建议引用 tag：

```text
template-v1.0.0
```

## Recommended Flow

1. Clone template by tag.

```bash
git clone --branch template-v1.0.0 git@four.github.com:muchen-ai/muchen-plateform.git <new-project>
```

2. Remove template Git history if the new project needs its own repository.

```bash
rm -rf <new-project>/.git
```

3. Replace project-specific values.

- 项目中文名和英文名。
- 后台标题、Logo、favicon。
- 小程序名称、微信 AppID、H5 域名。
- 数据库名、容器名、镜像名。
- 默认租户、默认应用配置、分享文案。

4. Add business modules.

- 后端新增独立 module。
- 后台新增独立 views/api/store 域。
- 小程序新增独立 pages/api/store 域。
- 同步菜单、权限、SQL、README。

5. Run acceptance checks.

```bash
docker compose -f docker-compose.local.yml up -d --build
```

检查：

- `http://localhost:80`
- `http://localhost:3000`
- `http://localhost:48080/actuator/health`

## Skill Guardrails

- 不要把具体业务文档写回模板仓。
- 不要直接修改 `system`、`infra`、`member`、`app` 基础模块来承载业务。
- 不要默认接入支付、审批、商城等重业务模块。
- 不要提交本地构建产物、依赖目录、zip 备份包、截图输出。
- 生成新业务项目后，必须更新根 README 和三端 README。
