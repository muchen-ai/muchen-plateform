#!/usr/bin/env python3
"""Migrate the macro-economic reporting snapshot into the Yudao database.

The command is intentionally an offline, one-time migration helper.  It does
not create a runtime ID mapping table: source UUIDs are converted to stable
positive bigint IDs, so the same source snapshot can be applied repeatedly.
Passwords are copied only as bcrypt hashes and are never written to the
manifest or command output.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation
from typing import Any, Dict, Iterable, List, Mapping, Optional, Sequence


SOURCE_DATABASE = "eco_reporting_v2"
TARGET_DATABASE = "muchen_platform"
MYSQL_CLIENT = os.getenv("MYSQL_CLIENT", "mysql")
IDENTIFIER = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")

# This is the complete production allow-list for the first migration.  The
# source snapshot may contain many historical users, but they must not enter
# the standard Yudao identity tables.
ALLOWED_USERS = {
    "xinxingAdmin": "super_admin",
    "cwjqqj": "reporter",
    "hxycwcl": "reporter",
    "sljzyy": "reporter",
    "xzzju-xxy": "reporter",
    "ybjlz": "reporter",
}

SOURCE_TABLES = {
    "users": ["id", "username", "password", "real_name", "email", "phone", "status", "dept_id"],
    "departments": ["id", "parent_id", "name", "sort", "leader_id", "status"],
    "indicators": [
        "id", "parent_id", "name", "code", "level", "unit", "data_type",
        "sort_order", "status", "created_by", "updated_by", "created_at",
        "updated_at", "dept_id", "min_value", "max_value",
    ],
    "report_templates": [
        "id", "name", "frequency", "status", "description", "created_by",
        "updated_by", "created_at", "updated_at", "remark", "issuing_dept_id",
        "aggregate_enabled",
    ],
    "template_fields": [
        "id", "template_id", "sort_order", "required", "created_at",
        "updated_at", "indicator_id", "aggregate_rule", "aggregate_fixed_value",
    ],
    "report_tasks": [
        "id", "template_id", "dept_id", "frequency", "period_value", "status",
        "deadline", "submitted_at", "submitted_by", "accepted_at", "accepted_by",
        "description", "reporter_note", "created_by", "updated_by", "created_at",
        "updated_at", "auditor_name", "reporter_name", "return_reason",
    ],
    "task_fields": [
        "id", "task_id", "indicator_name", "indicator_code", "unit", "data_type",
        "data_source", "sort_order", "required", "created_at", "updated_at",
        "indicator_dept_id", "min_value", "max_value",
    ],
    "report_data": [
        "id", "task_id", "task_field_id", "value", "forecast_value", "note",
        "filled_by", "filled_at", "created_at", "updated_at",
    ],
    "report_attachments": [
        "id", "task_id", "file_name", "file_size", "file_type", "uploaded_by",
        "uploaded_at",
    ],
    "summary_results": [
        "id", "template_id", "frequency", "period_value", "indicator_code",
        "indicator_name", "unit", "aggregate_rule", "value", "filled_count",
        "total_count", "missing_depts", "computed_at", "computed_by",
    ],
}


@dataclass(frozen=True)
class DatabaseConfig:
    host: str
    port: int
    database: str
    user: str
    password: str

    @classmethod
    def from_env(cls, prefix: str, default_database: str) -> "DatabaseConfig":
        return cls(
            host=os.getenv(prefix + "HOST", "127.0.0.1"),
            port=int(os.getenv(prefix + "PORT", "3306")),
            database=os.getenv(prefix + "DATABASE", default_database),
            user=os.getenv(prefix + "USER", "root"),
            password=os.getenv(prefix + "PASSWORD", ""),
        )


def stable_id(source_id: Optional[str]) -> Optional[int]:
    """Convert a source UUID into a deterministic positive bigint."""
    if not source_id:
        return None
    digest = hashlib.sha256(str(source_id).encode("utf-8")).digest()
    value = int.from_bytes(digest[:8], "big") & 0x7FFF_FFFF_FFFF_FFFF
    return value if value > 1000 else value + 1001


def map_hami_status(status: Any) -> int:
    """Hami uses 1=enabled; Yudao uses 0=enabled."""
    return 0 if int(status or 0) == 1 else 1


def map_task_status(status: str) -> int:
    mapping = {"dispatched": 10, "draft": 20, "submitted": 30,
               "reviewing": 40, "returned": 50, "accepted": 60,
               "completed": 60, "revoked": 70}
    try:
        return mapping[str(status).lower()]
    except KeyError as exc:
        raise ValueError(f"unsupported source task status: {status}") from exc


def build_identity_records(rows: Iterable[Mapping[str, Any]], department_ids: Mapping[str, int]) -> List[Dict[str, Any]]:
    """Select and normalize the six approved accounts only."""
    records: List[Dict[str, Any]] = []
    for row in rows:
        username = str(row.get("username") or "")
        role_code = ALLOWED_USERS.get(username)
        if role_code is None:
            continue
        password_hash = str(row.get("password") or "")
        if not password_hash.startswith(("$2a$", "$2b$", "$2y$")):
            raise ValueError(f"refusing non-bcrypt credential for {username}")
        if not row.get("id"):
            raise ValueError(f"refusing identity without source id for {username}")
        source_dept = row.get("dept_id")
        records.append({
            "id": stable_id(row.get("id")),
            "username": username,
            "password": password_hash,
            "nickname": row.get("real_name") or username,
            "email": row.get("email"),
            "mobile": row.get("phone"),
            "dept_id": department_ids.get(str(source_dept)) if source_dept else None,
            "status": map_hami_status(row.get("status")),
            "role_code": role_code,
        })
    records.sort(key=lambda item: item["username"])
    if len(records) != len({item["username"] for item in records}):
        raise ValueError("duplicate approved username in source snapshot")
    if {item["username"] for item in records} != set(ALLOWED_USERS):
        missing = sorted(set(ALLOWED_USERS) - {item["username"] for item in records})
        raise ValueError("approved accounts missing from source snapshot: " + ", ".join(missing))
    return records


def render_manifest(counts: Mapping[str, int], records: Sequence[Mapping[str, Any]]) -> str:
    """Render an audit manifest without credentials or credential-shaped keys."""
    identity_material = "|".join(
        f"{item['username']}:{item.get('role_code', '')}:{item.get('dept_id') or ''}"
        for item in records
    )
    payload = {
        "version": 1,
        "counts": dict(sorted(counts.items())),
        "usernames": [item["username"] for item in records],
        "roles": {item["username"]: item.get("role_code", "") for item in records},
        "identity_checksum": hashlib.sha256(identity_material.encode("utf-8")).hexdigest(),
    }
    return json.dumps(payload, ensure_ascii=False, indent=2, sort_keys=True) + "\n"


def _sql_literal(value: Any) -> str:
    if value is None or value == "":
        return "NULL"
    if isinstance(value, bool):
        return "1" if value else "0"
    if isinstance(value, (int, float, Decimal)):
        return str(value)
    text = str(value).replace("\\", "\\\\").replace("'", "\\'")
    text = text.replace("\x00", "")
    return "'" + text + "'"


def _source_query(config: DatabaseConfig, table: str, columns: Sequence[str]) -> List[Dict[str, Any]]:
    if not IDENTIFIER.match(table) or any(not IDENTIFIER.match(column) for column in columns):
        raise ValueError("invalid source identifier")
    expression = "JSON_ARRAY(" + ",".join(f"`{column}`" for column in columns) + ")"
    sql = f"SELECT {expression} FROM `{table}`"
    output = _run_mysql(config, sql)
    rows: List[Dict[str, Any]] = []
    for line in output.splitlines():
        if not line.strip():
            continue
        values = json.loads(line)
        rows.append(dict(zip(columns, values)))
    return rows


def _run_mysql(config: DatabaseConfig, sql: str) -> str:
    command = [MYSQL_CLIENT, "--protocol=tcp", "-h", config.host, "-P", str(config.port),
               "-u", config.user, "--batch", "--raw", "--skip-column-names", config.database,
               "-e", sql]
    environment = dict(os.environ)
    if config.password:
        environment["MYSQL_PWD"] = config.password
    result = subprocess.run(command, env=environment, capture_output=True, text=True, check=False)
    if result.returncode:
        error = result.stderr.strip().splitlines()[-1:] or ["mysql command failed"]
        raise RuntimeError("database command failed: " + " ".join(error))
    return result.stdout


def load_source(config: DatabaseConfig) -> Dict[str, List[Dict[str, Any]]]:
    data = {table: _source_query(config, table, columns) for table, columns in SOURCE_TABLES.items()}
    return data


def _actor_id(source_id: Any, user_ids: Mapping[str, int]) -> str:
    return str(user_ids.get(str(source_id), "migration")) if source_id else "migration"


def _decimal_or_none(value: Any) -> Any:
    if value in (None, ""):
        return None
    try:
        return Decimal(str(value))
    except (InvalidOperation, ValueError):
        return None


def _required_datetime(value: Any, fallback: Any) -> Any:
    """Keep source timestamps and fill legacy null deadlines deterministically."""
    return value or fallback or "1970-01-01 00:00:00"


def normalize_source_data(data: Mapping[str, List[Dict[str, Any]]]) -> Dict[str, List[Dict[str, Any]]]:
    """Collapse legacy duplicate task identities before creating stable target IDs."""
    normalized = {table: [dict(row) for row in rows] for table, rows in data.items()}
    task_groups: Dict[tuple, List[Dict[str, Any]]] = defaultdict(list)
    for row in normalized["report_tasks"]:
        task_groups[(str(row.get("template_id")), str(row.get("dept_id")), str(row.get("period_value")))].append(row)

    canonical_tasks: List[Dict[str, Any]] = []
    task_aliases: Dict[str, str] = {}
    for rows in task_groups.values():
        canonical = max(rows, key=lambda row: (str(row.get("updated_at") or row.get("created_at") or ""), str(row.get("id"))))
        canonical_id = str(canonical["id"])
        canonical_tasks.append(canonical)
        task_aliases.update({str(row["id"]): canonical_id for row in rows})
    normalized["report_tasks"] = canonical_tasks

    field_groups: Dict[tuple, List[Dict[str, Any]]] = defaultdict(list)
    for row in normalized["task_fields"]:
        canonical_task_id = task_aliases.get(str(row.get("task_id")), str(row.get("task_id")))
        copied = dict(row, task_id=canonical_task_id)
        field_groups[(canonical_task_id, str(row.get("indicator_code")))].append(copied)

    canonical_fields: List[Dict[str, Any]] = []
    field_aliases: Dict[str, str] = {}
    for (canonical_task_id, _), rows in field_groups.items():
        canonical = max(rows, key=lambda row: (
            int(str(row.get("task_id")) == canonical_task_id),
            str(row.get("updated_at") or row.get("created_at") or ""),
            str(row.get("id")),
        ))
        canonical_id = str(canonical["id"])
        canonical_fields.append(canonical)
        field_aliases.update({str(row["id"]): canonical_id for row in rows})
    normalized["task_fields"] = canonical_fields

    normalized["report_data"] = [dict(
        row,
        task_id=task_aliases.get(str(row.get("task_id")), row.get("task_id")),
        task_field_id=field_aliases.get(str(row.get("task_field_id")), row.get("task_field_id")),
    ) for row in normalized["report_data"]]
    normalized["report_attachments"] = [dict(
        row, task_id=task_aliases.get(str(row.get("task_id")), row.get("task_id")),
    ) for row in normalized["report_attachments"]]
    return normalized


def _insert_upsert(table: str, columns: Sequence[str], rows: Iterable[Sequence[Any]]) -> List[str]:
    if not rows:
        return []
    values = ["(" + ", ".join(_sql_literal(value) for value in row) + ")" for row in rows]
    updates = ", ".join(f"`{column}`=VALUES(`{column}`)" for column in columns if column != "id")
    return [f"INSERT INTO `{table}` ({', '.join('`' + column + '`' for column in columns)}) VALUES\n  "
            + ",\n  ".join(values) + f"\nON DUPLICATE KEY UPDATE {updates};"]


def build_migration_sql(data: Mapping[str, List[Dict[str, Any]]], tenant_id: int,
                        disable_existing: bool = False) -> str:
    source_task_ids = sorted({stable_id(row.get("id")) for row in data["report_tasks"] if row.get("id")})
    source_task_field_ids = sorted({stable_id(row.get("id")) for row in data["task_fields"] if row.get("id")})
    data = normalize_source_data(data)
    departments = data["departments"]
    dept_ids = {str(row["id"]): stable_id(row["id"]) for row in departments}
    source_users = data["users"] if "users" in data else []
    identities = build_identity_records(source_users, dept_ids)
    user_ids = {str(row["id"]): item["id"] for row, item in zip(
        sorted((row for row in source_users if str(row.get("username") or "") in ALLOWED_USERS),
               key=lambda row: str(row.get("username"))), identities)}

    # Some legacy test tasks use a descriptive period identifier longer than the
    # original 16-character column. Preserve it verbatim before importing.
    # DDL commits implicitly in MySQL, so it must happen before the data transaction.
    statements: List[str] = [
        "SET NAMES utf8mb4;",
        f"USE `muchen_platform`;",
        "ALTER TABLE `eco_report_task` MODIFY COLUMN `period_value` varchar(32) NOT NULL COMMENT '期次';",
        "START TRANSACTION;",
    ]
    role_rows = [
        (1, tenant_id, "系统管理员", "super_admin", 1, 1, 0, 1, "区域指标采集平台系统管理员", "migration", "migration"),
        (2, tenant_id, "填报员", "reporter", 2, 3, 0, 1, "区域指标采集平台填报账号", "migration", "migration"),
    ]
    statements += _insert_upsert(
        "system_role", ["id", "tenant_id", "name", "code", "sort", "data_scope",
                         "status", "type", "remark", "creator", "updater"], role_rows)
    if disable_existing:
        names = ", ".join(_sql_literal(name) for name in ALLOWED_USERS)
        statements.append(f"UPDATE system_users SET status=1 WHERE tenant_id={tenant_id} AND username NOT IN ({names});")
        statements.append(
            "DELETE FROM system_user_role WHERE tenant_id=" + str(tenant_id)
            + " AND user_id IN (SELECT id FROM system_users WHERE tenant_id=" + str(tenant_id)
            + " AND username NOT IN (" + names + "));"
        )
        statements.append(
            "DELETE FROM system_user_role WHERE tenant_id=" + str(tenant_id)
            + " AND user_id NOT IN (SELECT id FROM system_users WHERE tenant_id=" + str(tenant_id)
            + " AND username IN (" + names + "));"
        )

    dept_rows = []
    for row in departments:
        dept_rows.append((dept_ids[str(row["id"])], tenant_id, row.get("name") or "未命名部门",
                          dept_ids.get(str(row.get("parent_id")), 0) if row.get("parent_id") else 0,
                          int(row.get("sort") or 0), user_ids.get(str(row.get("leader_id"))),
                          None, None, map_hami_status(row.get("status")), "migration", "migration"))
    statements += _insert_upsert(
        "system_dept", ["id", "tenant_id", "name", "parent_id", "sort", "leader_user_id",
                         "phone", "email", "status", "creator", "updater"], dept_rows)

    user_rows = []
    for item in identities:
        user_rows.append((item["id"], tenant_id, item["username"], item["password"], item["nickname"],
                          item.get("dept_id"), item.get("email"), item.get("mobile"), 0, "[]", "",
                          item["status"], "migration", "migration"))
    statements += _insert_upsert(
        "system_users", ["id", "tenant_id", "username", "password", "nickname", "dept_id",
                          "email", "mobile", "sex", "post_ids", "avatar", "status", "creator", "updater"], user_rows)
    statements.append("DELETE FROM system_user_role WHERE user_id IN (" + ",".join(str(item["id"]) for item in identities) + ");")
    role_links = [(item["id"], 1 if item["role_code"] == "super_admin" else 2, tenant_id, "migration", "migration") for item in identities]
    statements += _insert_upsert("system_user_role", ["user_id", "role_id", "tenant_id", "creator", "updater"], role_links)

    # Re-running a migration replaces only records traceable to this source snapshot.
    # This also removes stale child rows produced by an interrupted legacy import.
    if source_task_ids:
        task_id_list = ",".join(str(value) for value in source_task_ids)
        field_id_list = ",".join(str(value) for value in source_task_field_ids) or "0"
        statements += [
            f"DELETE FROM `eco_report_data` WHERE `tenant_id`={tenant_id} AND (`task_id` IN ({task_id_list}) OR `task_field_id` IN ({field_id_list}));",
            f"DELETE FROM `eco_report_attachment` WHERE `tenant_id`={tenant_id} AND `task_id` IN ({task_id_list});",
            f"DELETE FROM `eco_task_field` WHERE `tenant_id`={tenant_id} AND `task_id` IN ({task_id_list});",
            f"DELETE FROM `eco_report_task` WHERE `tenant_id`={tenant_id} AND `id` IN ({task_id_list});",
        ]

    indicator_rows = []
    for row in data["indicators"]:
        indicator_rows.append((stable_id(row["id"]), tenant_id, stable_id(row.get("parent_id")) or 0,
                               row.get("name") or "", row.get("code") or "", int(row.get("level") or 1),
                               row.get("unit"), row.get("data_type") or "DECIMAL", stable_id(row.get("dept_id")),
                               _decimal_or_none(row.get("min_value")), _decimal_or_none(row.get("max_value")),
                               int(row.get("sort_order") or 0), map_hami_status(row.get("status")),
                               _actor_id(row.get("created_by"), user_ids), row.get("created_at"),
                               _actor_id(row.get("updated_by"), user_ids), row.get("updated_at")))
    statements += _insert_upsert("eco_indicator", ["id", "tenant_id", "parent_id", "name", "code", "level", "unit",
                          "data_type", "dept_id", "min_value", "max_value", "sort", "status", "creator", "create_time", "updater", "update_time"], indicator_rows)

    template_rows = []
    for row in data["report_templates"]:
        template_rows.append((stable_id(row["id"]), tenant_id, stable_id(row.get("issuing_dept_id")) or 0,
                              row.get("name") or "", row.get("frequency") or "", int(bool(row.get("aggregate_enabled"))),
                              map_hami_status(row.get("status")), row.get("description"), row.get("remark"),
                              _actor_id(row.get("created_by"), user_ids), row.get("created_at"),
                              _actor_id(row.get("updated_by"), user_ids), row.get("updated_at")))
    statements += _insert_upsert("eco_report_template", ["id", "tenant_id", "issuing_dept_id", "name", "frequency",
                          "aggregate_enabled", "status", "description", "remark", "creator", "create_time", "updater", "update_time"], template_rows)

    template_field_rows = []
    for row in data["template_fields"]:
        template_field_rows.append((stable_id(row["id"]), tenant_id, stable_id(row["template_id"]), stable_id(row["indicator_id"]),
                                    row.get("aggregate_rule") or "SUM", _decimal_or_none(row.get("aggregate_fixed_value")),
                                    int(row.get("sort_order") or 0), int(bool(row.get("required"))), "migration", row.get("created_at"),
                                    "migration", row.get("updated_at")))
    statements += _insert_upsert("eco_template_field", ["id", "tenant_id", "template_id", "indicator_id", "aggregate_rule",
                          "aggregate_fixed_value", "sort", "required", "creator", "create_time", "updater", "update_time"], template_field_rows)

    task_rows = []
    for row in data["report_tasks"]:
        task_rows.append((stable_id(row["id"]), tenant_id, stable_id(row["template_id"]), stable_id(row["dept_id"]),
                          row.get("frequency") or "", row.get("period_value") or "", map_task_status(row.get("status")),
                          _required_datetime(row.get("deadline"), row.get("created_at")), row.get("submitted_at"), user_ids.get(str(row.get("submitted_by"))),
                          row.get("accepted_at"), user_ids.get(str(row.get("accepted_by"))), row.get("description"),
                          row.get("reporter_note"), row.get("return_reason"), row.get("reporter_name"), row.get("auditor_name"),
                          _actor_id(row.get("created_by"), user_ids), row.get("created_at"),
                          _actor_id(row.get("updated_by"), user_ids), row.get("updated_at")))
    statements += _insert_upsert("eco_report_task", ["id", "tenant_id", "template_id", "dept_id", "frequency", "period_value", "status",
                          "deadline", "submitted_at", "submitted_by", "accepted_at", "accepted_by", "description", "reporter_note",
                          "return_reason", "reporter_name", "auditor_name", "creator", "create_time", "updater", "update_time"], task_rows)

    task_field_rows = []
    for row in data["task_fields"]:
        task_field_rows.append((stable_id(row["id"]), tenant_id, stable_id(row["task_id"]), row.get("indicator_name") or "",
                                row.get("indicator_code") or "", row.get("unit"), row.get("data_type") or "DECIMAL",
                                stable_id(row.get("indicator_dept_id")), _decimal_or_none(row.get("min_value")), _decimal_or_none(row.get("max_value")),
                                row.get("data_source"), int(row.get("sort_order") or 0), int(bool(row.get("required"))), "migration",
                                row.get("created_at"), "migration", row.get("updated_at")))
    statements += _insert_upsert("eco_task_field", ["id", "tenant_id", "task_id", "indicator_name", "indicator_code", "unit", "data_type",
                          "indicator_dept_id", "min_value", "max_value", "data_source", "sort", "required", "creator", "create_time", "updater", "update_time"], task_field_rows)

    report_rows = []
    for row in data["report_data"]:
        report_rows.append((stable_id(row["id"]), tenant_id, stable_id(row["task_id"]), stable_id(row["task_field_id"]), row.get("value"),
                            row.get("forecast_value"), row.get("note"), user_ids.get(str(row.get("filled_by"))), row.get("filled_at"),
                            "migration", row.get("created_at"), "migration", row.get("updated_at")))
    statements += _insert_upsert("eco_report_data", ["id", "tenant_id", "task_id", "task_field_id", "value", "forecast_value", "note",
                          "filled_by", "filled_at", "creator", "create_time", "updater", "update_time"], report_rows)

    attachment_rows = []
    for row in data["report_attachments"]:
        attachment_rows.append((stable_id(row["id"]), tenant_id, stable_id(row["task_id"]), stable_id(row["id"]), row.get("file_name") or "",
                                int(row.get("file_size") or 0), row.get("file_type"), user_ids.get(str(row.get("uploaded_by"))) or 0,
                                row.get("uploaded_at"), "migration", row.get("uploaded_at"), "migration", row.get("uploaded_at")))
    statements += _insert_upsert("eco_report_attachment", ["id", "tenant_id", "task_id", "file_id", "file_name", "file_size", "file_type",
                          "uploaded_by", "uploaded_at", "creator", "create_time", "updater", "update_time"], attachment_rows)

    summary_rows = []
    for row in data["summary_results"]:
        summary_rows.append((stable_id(row["id"]), tenant_id, stable_id(row["template_id"]), row.get("frequency") or "", row.get("period_value") or "",
                             row.get("indicator_code") or "", row.get("indicator_name") or "", row.get("unit"), row.get("aggregate_rule") or "SUM",
                             _decimal_or_none(row.get("value")), int(row.get("filled_count") or 0), int(row.get("total_count") or 0),
                             row.get("missing_depts"), row.get("computed_at"), user_ids.get(str(row.get("computed_by"))), "migration",
                             row.get("computed_at"), "migration", row.get("computed_at")))
    statements += _insert_upsert("eco_summary_result", ["id", "tenant_id", "template_id", "frequency", "period_value", "indicator_code",
                          "indicator_name", "unit", "aggregate_rule", "value", "filled_count", "total_count", "missing_depts", "computed_at",
                          "computed_by", "creator", "create_time", "updater", "update_time"], summary_rows)
    statements += ["COMMIT;"]
    return "\n\n".join(statements) + "\n"


def _counts(data: Mapping[str, List[Dict[str, Any]]], identities: Sequence[Mapping[str, Any]]) -> Dict[str, int]:
    counts = {table: len(rows) for table, rows in data.items() if table != "users"}
    counts["users"] = len(identities)
    return counts


def _write_manifest(path: str, counts: Mapping[str, int], identities: Sequence[Mapping[str, Any]]) -> None:
    with open(path, "w", encoding="utf-8") as handle:
        handle.write(render_manifest(counts, identities))


def _verify(config: DatabaseConfig, expected: Mapping[str, int], identities: Sequence[Mapping[str, Any]], tenant_id: int) -> None:
    actual = {}
    for table, count in expected.items():
        target = "system_users" if table == "users" else "system_dept" if table == "departments" else {
            "indicators": "eco_indicator", "report_templates": "eco_report_template", "template_fields": "eco_template_field",
            "report_tasks": "eco_report_task", "task_fields": "eco_task_field", "report_data": "eco_report_data",
            "report_attachments": "eco_report_attachment", "summary_results": "eco_summary_result",
        }.get(table)
        if target is None:
            continue
        where = f"tenant_id={tenant_id}"
        if table == "users":
            names = ",".join(_sql_literal(item["username"]) for item in identities)
            where += f" AND username IN ({names})"
        result = _run_mysql(config, f"SELECT COUNT(*) FROM `{target}` WHERE {where}").strip()
        actual[table] = int(result or 0)
    mismatches = {table: (expected[table], actual.get(table, 0)) for table in expected if expected[table] != actual.get(table, 0)}
    if mismatches:
        raise RuntimeError("migration verification failed: " + json.dumps(mismatches, ensure_ascii=False, sort_keys=True))


def main(argv: Optional[Sequence[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Migrate Hami reporting data into Yudao")
    parser.add_argument("mode", choices=("plan", "apply", "verify"))
    parser.add_argument("--confirm", action="store_true", help="required for apply")
    parser.add_argument("--disable-existing", action="store_true", help="disable non-allowlisted target accounts")
    parser.add_argument("--manifest", default=os.getenv("ECO_MIGRATION_MANIFEST", "eco-migration-manifest.json"))
    args = parser.parse_args(argv)
    source = DatabaseConfig.from_env("ECO_SOURCE_", SOURCE_DATABASE)
    target = DatabaseConfig.from_env("ECO_TARGET_", TARGET_DATABASE)
    tenant_id = int(os.getenv("ECO_TARGET_TENANT_ID", "0"))
    if args.mode == "apply" and (not args.confirm or tenant_id <= 0):
        parser.error("apply requires --confirm and ECO_TARGET_TENANT_ID")

    source_data = load_source(source)
    data = normalize_source_data(source_data)
    departments = data["departments"]
    dept_ids = {str(row["id"]): stable_id(row["id"]) for row in departments}
    identities = build_identity_records(data["users"], dept_ids)
    counts = _counts(data, identities)
    if args.mode == "plan":
        _write_manifest(args.manifest, counts, identities)
        print(render_manifest(counts, identities), end="")
        return 0
    if args.mode == "apply":
        sql = build_migration_sql(source_data, tenant_id, args.disable_existing)
        with tempfile.NamedTemporaryFile("w", suffix=".sql", delete=False, encoding="utf-8") as handle:
            sql_path = handle.name
            handle.write(sql)
        try:
            with open(sql_path, "r", encoding="utf-8") as handle:
                command = [MYSQL_CLIENT, "--protocol=tcp", "-h", target.host, "-P", str(target.port),
                           "-u", target.user, target.database]
                environment = dict(os.environ)
                if target.password:
                    environment["MYSQL_PWD"] = target.password
                result = subprocess.run(command, stdin=handle, env=environment, capture_output=True, text=True, check=False)
                if result.returncode:
                    raise RuntimeError("target migration failed: " + (result.stderr.strip().splitlines()[-1] if result.stderr.strip() else "unknown error"))
        finally:
            os.unlink(sql_path)
        _write_manifest(args.manifest, counts, identities)
        _verify(target, counts, identities, tenant_id)
        print("migration applied and verified: " + json.dumps(counts, ensure_ascii=False, sort_keys=True))
        return 0
    with open(args.manifest, "r", encoding="utf-8") as handle:
        manifest = json.load(handle)
    if manifest.get("counts") != counts:
        raise RuntimeError("source snapshot does not match manifest counts")
    _verify(target, counts, identities, tenant_id)
    print("migration verification passed")
    return 0


if __name__ == "__main__":
    sys.exit(main())
