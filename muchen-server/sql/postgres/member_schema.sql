DROP FUNCTION IF EXISTS find_in_set(bigint, text);
DROP FUNCTION IF EXISTS find_in_set(integer, text);

CREATE OR REPLACE FUNCTION find_in_set(needle bigint, haystack text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN haystack IS NULL OR haystack = '' THEN false
    ELSE array_position(string_to_array(haystack, ','), needle::text) IS NOT NULL
  END
$$;

CREATE OR REPLACE FUNCTION find_in_set(needle integer, haystack text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT find_in_set(needle::bigint, haystack)
$$;

CREATE SEQUENCE IF NOT EXISTS member_user_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_user (
  id bigint DEFAULT nextval('member_user_seq'::regclass) NOT NULL,
  mobile varchar(20),
  email varchar(50),
  password varchar(100) DEFAULT '' NOT NULL,
  status smallint DEFAULT 0 NOT NULL,
  register_ip varchar(50) DEFAULT '' NOT NULL,
  register_terminal smallint,
  login_ip varchar(50) DEFAULT '',
  login_date timestamp,
  nickname varchar(30) DEFAULT '' NOT NULL,
  avatar varchar(512) DEFAULT '',
  name varchar(30),
  sex smallint DEFAULT 0,
  birthday timestamp,
  area_id integer,
  mark varchar(255),
  point integer DEFAULT 0,
  tag_ids varchar(255),
  level_id bigint,
  experience integer DEFAULT 0,
  group_id bigint,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_user_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_user_seq OWNED BY member_user.id;
CREATE INDEX IF NOT EXISTS idx_member_user_mobile ON member_user(mobile);
CREATE INDEX IF NOT EXISTS idx_member_user_email ON member_user(email);
CREATE INDEX IF NOT EXISTS idx_member_user_tenant ON member_user(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_address_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_address (
  id bigint DEFAULT nextval('member_address_seq'::regclass) NOT NULL,
  user_id bigint NOT NULL,
  name varchar(30) NOT NULL,
  mobile varchar(20) NOT NULL,
  area_id bigint NOT NULL,
  detail_address varchar(250) NOT NULL,
  default_status boolean DEFAULT false NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_address_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_address_seq OWNED BY member_address.id;
CREATE INDEX IF NOT EXISTS idx_member_address_user_id ON member_address(user_id);
CREATE INDEX IF NOT EXISTS idx_member_address_tenant ON member_address(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_tag_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_tag (
  id bigint DEFAULT nextval('member_tag_seq'::regclass) NOT NULL,
  name varchar(30) NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_tag_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_tag_seq OWNED BY member_tag.id;
CREATE INDEX IF NOT EXISTS idx_member_tag_tenant ON member_tag(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_level_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_level (
  id bigint DEFAULT nextval('member_level_seq'::regclass) NOT NULL,
  name varchar(30) NOT NULL,
  level integer NOT NULL,
  experience integer DEFAULT 0 NOT NULL,
  discount_percent integer DEFAULT 100 NOT NULL,
  icon varchar(512) DEFAULT '',
  background_url varchar(512) DEFAULT '',
  status smallint DEFAULT 0 NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_level_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_level_seq OWNED BY member_level.id;
CREATE INDEX IF NOT EXISTS idx_member_level_tenant ON member_level(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_group_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_group (
  id bigint DEFAULT nextval('member_group_seq'::regclass) NOT NULL,
  name varchar(30) NOT NULL,
  remark varchar(255) DEFAULT '',
  status smallint DEFAULT 0 NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_group_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_group_seq OWNED BY member_group.id;
CREATE INDEX IF NOT EXISTS idx_member_group_tenant ON member_group(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_config_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_config (
  id bigint DEFAULT nextval('member_config_seq'::regclass) NOT NULL,
  point_trade_deduct_enable boolean DEFAULT false NOT NULL,
  point_trade_deduct_unit_price integer DEFAULT 0 NOT NULL,
  point_trade_deduct_max_price integer DEFAULT 0 NOT NULL,
  point_trade_give_point integer DEFAULT 0 NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_config_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_config_seq OWNED BY member_config.id;
CREATE INDEX IF NOT EXISTS idx_member_config_tenant ON member_config(tenant_id);
INSERT INTO member_config (
  id, point_trade_deduct_enable, point_trade_deduct_unit_price,
  point_trade_deduct_max_price, point_trade_give_point,
  creator, create_time, updater, update_time, deleted, tenant_id
) VALUES (
  1, false, 0, 0, 0, 'admin', TIMESTAMP '2026-06-04 00:00:00',
  'admin', TIMESTAMP '2026-06-04 00:00:00', false, 1
) ON CONFLICT (id) DO NOTHING;
SELECT setval('member_config_seq', GREATEST((SELECT COALESCE(MAX(id), 1) FROM member_config), 1), true);

CREATE SEQUENCE IF NOT EXISTS member_point_record_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_point_record (
  id bigint DEFAULT nextval('member_point_record_seq'::regclass) NOT NULL,
  user_id bigint NOT NULL,
  biz_id varchar(64),
  biz_type integer,
  title varchar(255) DEFAULT '',
  description varchar(512) DEFAULT '',
  point integer DEFAULT 0 NOT NULL,
  total_point integer DEFAULT 0 NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_point_record_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_point_record_seq OWNED BY member_point_record.id;
CREATE INDEX IF NOT EXISTS idx_member_point_record_user ON member_point_record(user_id);
CREATE INDEX IF NOT EXISTS idx_member_point_record_tenant ON member_point_record(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_sign_in_config_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_sign_in_config (
  id bigint DEFAULT nextval('member_sign_in_config_seq'::regclass) NOT NULL,
  day integer NOT NULL,
  point integer DEFAULT 0 NOT NULL,
  experience integer DEFAULT 0 NOT NULL,
  status smallint DEFAULT 0 NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_sign_in_config_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_sign_in_config_seq OWNED BY member_sign_in_config.id;
CREATE INDEX IF NOT EXISTS idx_member_sign_in_config_tenant ON member_sign_in_config(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_sign_in_record_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_sign_in_record (
  id bigint DEFAULT nextval('member_sign_in_record_seq'::regclass) NOT NULL,
  user_id bigint NOT NULL,
  day integer NOT NULL,
  point integer DEFAULT 0 NOT NULL,
  experience integer DEFAULT 0 NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_sign_in_record_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_sign_in_record_seq OWNED BY member_sign_in_record.id;
CREATE INDEX IF NOT EXISTS idx_member_sign_in_record_user ON member_sign_in_record(user_id);
CREATE INDEX IF NOT EXISTS idx_member_sign_in_record_tenant ON member_sign_in_record(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_level_record_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_level_record (
  id bigint DEFAULT nextval('member_level_record_seq'::regclass) NOT NULL,
  user_id bigint NOT NULL,
  level_id bigint,
  level integer,
  discount_percent integer DEFAULT 100,
  experience integer DEFAULT 0,
  user_experience integer DEFAULT 0,
  remark varchar(255) DEFAULT '',
  description varchar(512) DEFAULT '',
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_level_record_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_level_record_seq OWNED BY member_level_record.id;
CREATE INDEX IF NOT EXISTS idx_member_level_record_user ON member_level_record(user_id);
CREATE INDEX IF NOT EXISTS idx_member_level_record_tenant ON member_level_record(tenant_id);

CREATE SEQUENCE IF NOT EXISTS member_experience_record_seq START WITH 1 INCREMENT BY 1;
CREATE TABLE IF NOT EXISTS member_experience_record (
  id bigint DEFAULT nextval('member_experience_record_seq'::regclass) NOT NULL,
  user_id bigint NOT NULL,
  biz_type integer,
  biz_id varchar(64),
  title varchar(255) DEFAULT '',
  description varchar(512) DEFAULT '',
  experience integer DEFAULT 0 NOT NULL,
  total_experience integer DEFAULT 0 NOT NULL,
  creator varchar(64) DEFAULT '',
  create_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  updater varchar(64) DEFAULT '',
  update_time timestamp DEFAULT CURRENT_TIMESTAMP NOT NULL,
  deleted boolean DEFAULT false NOT NULL,
  tenant_id bigint DEFAULT 1 NOT NULL,
  CONSTRAINT member_experience_record_pkey PRIMARY KEY (id)
);
ALTER SEQUENCE member_experience_record_seq OWNED BY member_experience_record.id;
CREATE INDEX IF NOT EXISTS idx_member_experience_record_user ON member_experience_record(user_id);
CREATE INDEX IF NOT EXISTS idx_member_experience_record_tenant ON member_experience_record(tenant_id);
