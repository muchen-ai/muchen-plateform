CREATE TABLE feedback_ticket (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    request_id VARCHAR(64) NOT NULL,
    content VARCHAR(1000) NOT NULL,
    status TINYINT NOT NULL DEFAULT 0,
    reply VARCHAR(1000),
    creator VARCHAR(64),
    create_time DATETIME NOT NULL,
    updater VARCHAR(64),
    update_time DATETIME NOT NULL,
    deleted BIT DEFAULT 0,
    UNIQUE (tenant_id, member_id, request_id)
);

CREATE TABLE feedback_attachment (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    tenant_id BIGINT NOT NULL,
    member_id BIGINT NOT NULL,
    ticket_id BIGINT,
    media_type VARCHAR(32) NOT NULL,
    content BLOB NOT NULL,
    creator VARCHAR(64),
    create_time DATETIME NOT NULL,
    updater VARCHAR(64),
    update_time DATETIME NOT NULL,
    deleted BIT DEFAULT 0
);
