"""使用本地 Compose 所用的 SQL 文件生成独立的 MySQL 空库安装脚本。"""
from pathlib import Path
import sys

sql = Path(__file__).resolve().parents[1] / 'muchen-server/sql'
target = sql / 'init/muchen_platform_mysql_init.sql'
files = ('quartz.sql', 'muchen_platform.sql', 'member_schema.sql')
content = """-- 由 scripts/baseline.py 生成，仅用于空库安装，严禁用于升级。
-- 导入前请先选定目标数据库。

"""
for file in files:
    content += '-- 来源文件 sql/mysql/' + file + '\n' + (sql / 'mysql' / file).read_text().rstrip() + '\n\n'
content = content.rstrip() + '\n'
if '--check' in sys.argv:
    if content != target.read_text() or 'DROP TABLE' in content.upper():
        sys.exit('检查空库脚本并重新运行 python3 scripts/baseline.py')
else:
    target.write_text(content)
