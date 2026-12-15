-- Additive only. Keep the original JSON layout readable by older clients.
ALTER TABLE app_config ADD COLUMN agreements JSON NULL COMMENT '用户协议、隐私政策、关于我们';
ALTER TABLE app_decorate_template
    ADD COLUMN version INT NOT NULL DEFAULT 1 COMMENT '乐观锁版本',
    ADD COLUMN previous_snapshot JSON NULL COMMENT '上一次发布内容';

-- Only remove the original sample defaults. A customer-defined share is left untouched.
UPDATE app_config
SET share = JSON_OBJECT('methods', JSON_ARRAY('forward', 'link'))
WHERE id = 1 AND share = JSON_OBJECT('methods', JSON_ARRAY('forward', 'link'), 'title', '沐辰应用',
    'image', '/static/logo.png', 'desc', '通用小程序开发平台', 'linkAddress', 'http://127.0.0.1:3000');
