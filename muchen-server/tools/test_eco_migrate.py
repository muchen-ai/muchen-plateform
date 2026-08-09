import unittest

from eco_migrate import (
    ALLOWED_USERS,
    SOURCE_TABLES,
    build_identity_records,
    build_migration_sql,
    normalize_source_data,
    _required_datetime,
    _decimal_or_none,
    map_hami_status,
    map_task_status,
    render_manifest,
)


class EcoMigrationContractTest(unittest.TestCase):
    def test_migration_expands_task_period_column_without_truncating_legacy_periods(self):
        data = {table: [] for table in SOURCE_TABLES}
        data["users"] = [
            {"id": username, "username": username, "password": "$2b$10$hash", "status": 1, "dept_id": None}
            for username in ALLOWED_USERS
        ]
        data["report_tasks"] = [{
            "id": "legacy-task", "template_id": "legacy-template", "dept_id": "legacy-dept",
            "frequency": "monthly", "period_value": "E2E-DELETE-mskhjmqf", "status": "draft",
            "created_at": "2026-07-01 00:00:00",
        }]

        sql = build_migration_sql(data, tenant_id=1)

        self.assertIn("ALTER TABLE `eco_report_task` MODIFY COLUMN `period_value` varchar(32) NOT NULL COMMENT '期次';", sql)
        self.assertIn("E2E-DELETE-mskhjmqf", sql)

    def test_duplicate_task_identity_keeps_one_task_and_its_canonical_fields(self):
        data = {table: [] for table in SOURCE_TABLES}
        data["report_tasks"] = [
            {"id": "first-task", "template_id": "template", "dept_id": "dept", "period_value": "2026-06",
             "created_at": "2026-06-01 00:00:00", "updated_at": "2026-06-01 00:00:00"},
            {"id": "second-task", "template_id": "template", "dept_id": "dept", "period_value": "2026-06",
             "created_at": "2026-06-02 00:00:00", "updated_at": "2026-06-02 00:00:00"},
        ]
        data["task_fields"] = [
            {"id": "first-field", "task_id": "first-task", "indicator_code": "GDP",
             "created_at": "2026-06-01 00:00:00", "updated_at": "2026-06-01 00:00:00"},
            {"id": "second-field", "task_id": "second-task", "indicator_code": "GDP",
             "created_at": "2026-06-02 00:00:00", "updated_at": "2026-06-02 00:00:00"},
        ]

        normalized = normalize_source_data(data)

        self.assertEqual(["second-task"], [row["id"] for row in normalized["report_tasks"]])
        self.assertEqual(["second-field"], [row["id"] for row in normalized["task_fields"]])

    def test_only_six_formal_users_are_selected(self):
        rows = [
            {"id": username, "username": username, "password": "$2b$10$hash", "status": 1, "dept_id": None}
            for username in ALLOWED_USERS
        ] + [{"id": "soybean", "username": "soybean", "password": "plain", "status": 1, "dept_id": None}]

        records = build_identity_records(rows, {})

        self.assertEqual(set(ALLOWED_USERS), {item["username"] for item in records})
        self.assertNotIn("soybean", {item["username"] for item in records})
        self.assertTrue(all(item["password"].startswith("$2b$") for item in records))

    def test_status_and_task_state_mapping_is_explicit(self):
        self.assertEqual(0, map_hami_status(1))
        self.assertEqual(1, map_hami_status(0))
        self.assertEqual(10, map_task_status("dispatched"))
        self.assertEqual(60, map_task_status("accepted"))
        self.assertEqual(70, map_task_status("revoked"))
        with self.assertRaises(ValueError):
            map_task_status("unknown")

    def test_manifest_does_not_contain_plaintext_passwords(self):
        manifest = render_manifest(
            {"users": 6, "departments": 17},
            [{"username": "xinxingAdmin", "password": "$2b$10$hash"}],
        )

        self.assertNotIn("$2b$10$hash", manifest)
        self.assertNotIn("password", manifest.lower())
        self.assertIn('"usernames"', manifest)
        self.assertIn('xinxingAdmin', manifest)

    def test_legacy_null_deadline_uses_creation_time(self):
        self.assertEqual("2026-06-03 06:42:01", _required_datetime(None, "2026-06-03 06:42:01"))
        self.assertEqual("2026-07-01 00:00:00", _required_datetime("2026-07-01 00:00:00", "2026-06-03 06:42:01"))

    def test_decimal_values_are_preserved_for_business_ranges(self):
        self.assertEqual("12.50", str(_decimal_or_none("12.50")))
        self.assertIsNone(_decimal_or_none("not-a-number"))


if __name__ == "__main__":
    unittest.main()
