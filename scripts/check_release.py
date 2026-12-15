#!/usr/bin/env python3
"""Read the deployment's public endpoints and validate the published settings."""
import argparse
import ipaddress
import json
import re
from urllib.parse import urlsplit
from urllib.request import urlopen

parser = argparse.ArgumentParser()
parser.add_argument('api', help='正式 API 根地址，如 https://api.example.org')
args = parser.parse_args()


def require(ok, label):
    if not ok:
        raise SystemExit('发布检查失败，' + label)


def check_address(value, label):
    url = urlsplit(value)
    host = (url.hostname or '').rstrip('.')
    require(url.scheme == 'https' and '.' in host and not host.endswith('.localhost')
            and not url.username and not url.password, label + ' 需要正式 HTTPS 域名')
    try:
        require(ipaddress.ip_address(host).is_global, label + ' 不能使用本机或内网地址')
    except ValueError:
        pass


def read(path):
    with urlopen(args.api.rstrip('/') + '/app-api/app/' + path, timeout=10) as response:
        check_address(response.geturl(), path)
        result = json.load(response)
    require(result.get('code') == 0 and isinstance(result.get('data'), dict), path + ' 接口异常')
    return result['data']


check_address(args.api, 'API')
config = read('config')
require(config.get('name', '').strip() not in ('', '沐辰应用'), '请确认正式应用名称')
require(re.fullmatch('#[0-9a-fA-F]{6}', (config.get('theme') or {}).get('primaryColor', '')), '主题色无效')
for key in ('privacyPolicy', 'userAgreement'):
    require(((config.get('agreements') or {}).get(key) or '').strip(), '缺少协议正文 ' + key)
share = config.get('share') or {}
for key, value in [('cdnUrl', config.get('cdnUrl')), ('share.linkAddress', share.get('linkAddress')),
                   ('logo', config.get('logo')), ('share.image', share.get('image'))]:
    if value and not (key in ('logo', 'share.image') and value.startswith('/static/')):
        check_address(value, key)
template = read('decorate/template')
require(template.get('id') and template.get('used') and template.get('version'), '没有启用的模板版本')
print('应用配置、协议和已发布模板检查通过。请继续真机验证授权、分享和跳转。')
