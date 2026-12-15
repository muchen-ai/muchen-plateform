#!/usr/bin/env python3
"""Initialize a new copy once. Re-running recreates only missing local files."""
import argparse
import json
from pathlib import Path
import re
import secrets
import subprocess
import sys
import zlib

root = Path(__file__).resolve().parents[1]
metadata = root / 'project.json'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--id', help='项目标识，如 city-help')
parser.add_argument('--name', help='品牌和初始租户名')
parser.add_argument('--base-port', type=int, help='连续五个端口，依次用于 API、后台、H5、MySQL、Redis')
parser.add_argument('--db', help='数据库标识，默认用项目标识替换连字符')
parser.add_argument('--domain', help='正式根域名，如 example.org，将使用 api、admin 子域')
parser.add_argument('--appid', help='微信小程序 AppID')
parser.add_argument('--logo', type=Path, help='项目 PNG 标志')
parser.add_argument('--no-feedback', action='store_true', help='禁用意见反馈样板')
args = parser.parse_args()
fresh = not metadata.exists()
previous = {} if fresh else json.loads(metadata.read_text())
slug = args.id or previous.get('id') or input('项目标识 (city-help) ').strip()
name = args.name or previous.get('name') or input('应用和租户名称 ').strip()
base = args.base_port if args.base_port is not None else previous.get('basePort', 20000 + zlib.crc32(slug.encode()) % 5000 * 5)
db = args.db or previous.get('database', slug.replace('-', '_'))
appid = args.appid or previous.get('appid', '')
domain = args.domain or previous.get('domain', '')
feedback = previous.get('feedback', True) and not args.no_feedback
if not re.fullmatch('[a-z][a-z0-9-]{1,39}', slug) or slug == 'muchen-platform':
    parser.error('请使用独立的小写项目标识，字母开头，长度 2–40')
if not re.fullmatch(r'[\w .·（）()-]{1,30}', name) or not name.strip():
    parser.error('名称须为 1–30 个文字、数字、空格或常用连接符')
if not re.fullmatch('[a-z][a-z0-9_]{1,62}', db) or db in ('mysql', 'information_schema', 'performance_schema', 'sys'):
    parser.error('请使用非系统数据库标识')
if not 1024 <= base <= 65531:
    parser.error('起始端口应为 1024–65531')
if domain and not re.fullmatch(r'(?:[a-z0-9][a-z0-9-]*\.)+[a-z]{2,}', domain):
    parser.error('请使用不带协议和路径的根域名')
if appid and not re.fullmatch('wx[0-9a-fA-F]{16}', appid):
    parser.error('微信 AppID 格式错误')
if args.logo and not args.logo.read_bytes().startswith(b'\x89PNG\r\n\x1a\n'):
    parser.error('标志须为 PNG')
config = dict(id=slug, name=name, basePort=base, database=db, domain=domain, appid=appid, feedback=feedback)
if not fresh and (config != previous or args.logo):
    parser.error('已有项目，拒绝覆盖。请在项目配置、品牌后台及新迁移里维护变更')

app = root / 'muchen-app'
admin = root / 'muchen-admin-front'
enabled = str(feedback).lower()
api, console, h5 = [f'http://127.0.0.1:{base + i}' for i in range(3)]
files = {
    root / '.env': f"""COMPOSE_PROJECT_NAME={slug}
MYSQL_DATABASE={db}
MYSQL_ROOT_PASSWORD={secrets.token_hex(16)}
API_PORT={base}
MYSQL_PORT={base+3}
REDIS_PORT={base+4}
FEEDBACK_ENABLED={enabled}
""",
    app / '.env.development.local': f"""MUCHEN_DEV_BASE_URL={api}
MUCHEN_ADMIN_ORIGIN={console}
MUCHEN_H5_URL={h5}
MUCHEN_DEV_PORT={base+2}
""",
    admin / '.env.env.local.local': f"""VITE_BASE_URL={api}
VITE_APP_H5_DOMAIN={h5}
VITE_PORT={base+1}
VITE_APP_DEFAULT_LOGIN_TENANT={name}
VITE_OPEN=false
"""
}
if domain:
    files[app / '.env.production.local'] = f"""MUCHEN_BASE_URL=https://api.{domain}
MUCHEN_ADMIN_ORIGIN=https://admin.{domain}
MUCHEN_H5_URL=https://{domain}
"""
    files[admin / '.env.prod.local'] = f"""VITE_BASE_URL=https://api.{domain}
VITE_APP_H5_DOMAIN=https://{domain}
"""
if fresh:
    for path in files:
        if path.exists() or path.is_symlink():
            parser.error(f'保留现有文件 {path}，请在新副本运行初始化')
    manifest = app / 'manifest.json'
    data = json.loads(manifest.read_text())
    data['name'] = data['h5']['title'] = name
    data['description'] = name
    data['mp-weixin']['appid'] = appid
    data['mp-weixin']['setting']['urlCheck'] = bool(appid)
    manifest.write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
    if args.logo:
        logo = args.logo.read_bytes()
        for target in (app / 'static/logo.png', app / 'static/favicon.png',
                       admin / 'src/assets/imgs/logo.png', admin / 'public/logo.png'):
            target.write_bytes(logo)
    env = app / '.env'
    env.write_text(env.read_text().replace('MUCHEN_FEEDBACK_ENABLED=true', 'MUCHEN_FEEDBACK_ENABLED=' + enabled))
    env = admin / '.env'
    env.write_text(env.read_text().replace('VITE_APP_TITLE=沐辰管理平台', 'VITE_APP_TITLE=' + name + '管理后台')
                   .replace('VITE_FEEDBACK_ENABLED=true', 'VITE_FEEDBACK_ENABLED=' + enabled))
    store = app / 'sheep/store/app.js'
    store.write_text(store.read_text().replace("'沐辰应用'", repr(name)).replace("'通用小程序开发底座'", repr(name)))
    server = root / 'muchen-server/yudao-server/src/main/resources/application.yaml'
    server.write_text(server.read_text().replace('water-mark: 沐辰平台', 'water-mark: ' + json.dumps(name, ensure_ascii=False))
                      .replace('title: 沐辰通用小程序开发平台', 'title: ' + json.dumps(name, ensure_ascii=False)))
    local = root / 'muchen-server/sql/local/admin.sql'
    local.write_text(local.read_text().replace('http://127.0.0.1:48080', api))
    seed = root / 'muchen-server/sql/mysql/muchen_platform.sql'
    seed.write_text(seed.read_text().replace("'沐辰平台'", "'" + name + "'")
                    .replace("(1, '沐辰应用', '/static/logo.png'", f"(1, '{name}', '/static/logo.png'"))
    subprocess.run([sys.executable, str(root / 'scripts/baseline.py')], check=True)
    metadata.write_text(json.dumps(config, ensure_ascii=False, indent=2) + '\n')
for path, content in files.items():
    if not path.exists():
        with path.open('x') as stream:
            path.chmod(0o600)
            stream.write(content)
print(f'{name}  API {api}  后台 {console}  H5 {h5}  数据库 {db}')
print('执行 bash scripts/dev.sh 启动。已有数据库务必沿用原 .env 中的凭据。')
