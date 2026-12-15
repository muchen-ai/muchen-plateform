CREATE TABLE IF NOT EXISTS feedback_ticket (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    request_id VARCHAR(64) COLLATE utf8mb4_bin NOT NULL,
    content VARCHAR(1000) NOT NULL,
    status TINYINT NOT NULL DEFAULT 0 COMMENT '0 待处理，1 处理中，2 已回复',
    reply VARCHAR(1000) DEFAULT NULL,
    creator VARCHAR(64) DEFAULT '',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updater VARCHAR(64) DEFAULT '',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted BIT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    UNIQUE KEY uk_feedback_request (tenant_id, member_id, request_id),
    KEY idx_feedback_member (tenant_id, member_id, id),
    KEY idx_feedback_queue (tenant_id, status, id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='意见反馈';

-- 反馈图片仅由鉴权接口读取。草稿图片在正式提交时绑定反馈。
CREATE TABLE IF NOT EXISTS feedback_attachment (
    id BIGINT NOT NULL AUTO_INCREMENT,
    tenant_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    ticket_id BIGINT DEFAULT NULL,
    media_type VARCHAR(32) NOT NULL,
    content MEDIUMBLOB NOT NULL,
    creator VARCHAR(64) DEFAULT '',
    create_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updater VARCHAR(64) DEFAULT '',
    update_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted BIT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_feedback_attachment (tenant_id, ticket_id, create_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='反馈私有图片';

-- 从现有菜单取得父节点，避免与已有业务主键冲突。
INSERT INTO system_menu (name, type, sort, parent_id, path, icon, component, component_name)
SELECT '意见反馈', 2, 20, root.id, 'feedback', 'ep:chat-dot-square', 'feedback/index', 'Feedback'
FROM system_menu root
WHERE root.path = '/member' AND root.deleted = 0
  AND NOT EXISTS (SELECT 1 FROM system_menu WHERE component = 'feedback/index' AND deleted = 0)
LIMIT 1;

INSERT INTO system_menu (name, permission, type, sort, parent_id)
SELECT action.name, action.permission, 3, action.sort, menu.id
FROM system_menu menu
JOIN (
    SELECT '反馈查询' AS name, 'feedback:ticket:query' AS permission, 1 AS sort
    UNION ALL SELECT '反馈受理', 'feedback:ticket:accept', 2
    UNION ALL SELECT '反馈回复', 'feedback:ticket:reply', 3
) action
WHERE menu.component = 'feedback/index' AND menu.deleted = 0
  AND NOT EXISTS (SELECT 1 FROM system_menu WHERE permission = action.permission AND deleted = 0);

-- 只给平台超级管理员初始权限，其他运营角色由管理员按需分配。
INSERT INTO system_role_menu (role_id, menu_id, tenant_id)
SELECT r.id, m.id, r.tenant_id
FROM system_role r
JOIN system_menu m ON m.component = 'feedback/index'
    OR m.permission IN ('feedback:ticket:query', 'feedback:ticket:accept', 'feedback:ticket:reply')
WHERE r.code = 'super_admin' AND r.deleted = 0 AND m.deleted = 0
  AND NOT EXISTS (SELECT 1 FROM system_role_menu
                  WHERE role_id = r.id AND menu_id = m.id AND deleted = 0);
