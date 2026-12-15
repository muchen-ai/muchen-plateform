-- 只供本地隔离测试库及 CI 使用，不得加入初始化脚本或版本迁移。
-- 使用本地测试管理员的口令创建两名会员，避免测试触发短信外发。
SET NAMES utf8mb4;
INSERT INTO member_user (mobile, password, nickname, tenant_id)
SELECT fixture.mobile, admin.password, fixture.nickname, admin.tenant_id
FROM system_users admin
CROSS JOIN (
    SELECT '13800000011' AS mobile, '测试会员甲' AS nickname
    UNION ALL SELECT '13800000012', '测试会员乙'
) fixture
WHERE admin.username = 'admin' AND admin.tenant_id = 1 AND admin.deleted = 0
  AND NOT EXISTS (SELECT 1 FROM member_user
                  WHERE tenant_id = admin.tenant_id AND mobile = fixture.mobile AND deleted = 0);
