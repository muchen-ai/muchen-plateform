#!/usr/bin/env python3
"""生成登录后可用的 uni-app 列表、详情、表单与请求模块。"""
import argparse
import json
from pathlib import Path
import re

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--name', required=True, help='功能路径，例如 repairs')
parser.add_argument('--title', required=True, help='显示名称，例如 报修')
args = parser.parse_args()
name, title = args.name, args.title.strip()
if not re.fullmatch(r'[a-z][a-z0-9-]{0,39}', name):
    parser.error('功能路径须以小写字母开头，只能包含小写字母、数字和连字符，最多 40 位')
if not re.fullmatch(r'[\w .·（）()-]{1,30}', title):
    parser.error('显示名称须为 1–30 个文字、数字、空格或常用连接符')

app = Path(__file__).resolve().parents[1] / 'muchen-app'
pages = app / 'pages' / name
api = app / 'sheep/api' / name
for path in (pages, api, api.with_suffix('.js')):
    if path.exists() or path.is_symlink():
        parser.error(f'保留已有路径 {path}，请选择其他功能名')
if f'pages/{name}/' in (app / 'pages.json').read_text(encoding='utf-8'):
    parser.error('该功能已注册路由，请检查 pages.json')


def write(path, template):
    with path.open('x', encoding='utf-8') as output:
        output.write(template.strip().replace('__NAME__', name).replace('__TITLE__', title) + '\n')


pages.mkdir()
api.mkdir()
write(api / 'index.js', """
import request from '@/sheep/request';

const custom = { auth: true, showLoading: false, showError: false };

export default {
  page: (pageNo) => request({ url: '/__NAME__/page', params: { pageNo, pageSize: 10 }, custom }),
  detail: (id) => request({ url: '/__NAME__/get', params: { id }, custom }),
  create: (data) => request({ url: '/__NAME__/create', method: 'POST', data, custom }),
};
""")

write(pages / 'usePage.js', """
import { ref, watch } from 'vue';
import { onLoad, onUnload } from '@dcloudio/uni-app';
import sheep from '@/sheep';

export function usePage(page, reset, load) {
  const user = sheep.$store('user');
  const ready = ref(false);
  const busy = ref(false);
  const error = ref('');
  let revision = 0;
  let params = {};

  function start(authenticated) {
    revision++;
    busy.value = false;
    error.value = '';
    reset();
    ready.value = authenticated;
    if (authenticated) load?.(params);
  }

  onLoad((options) => {
    if (page === 'detail') params = { id: options.id };
    start(sheep.$router.requireLogin('/pages/__NAME__/' + page, params));
  });
  watch(() => user.session, () => start(user.isLogin));
  onUnload(() => start(false));

  async function run(send, done) {
    if (!ready.value || busy.value) return;
    const current = revision;
    busy.value = true;
    error.value = '';
    const result = await send().catch(() => null);
    if (current !== revision) return;
    busy.value = false;
    if (result?.code === 0 && result.data != null) done(result.data);
    else error.value = result?.msg || '请求失败，请重试';
  }

  return { ready, busy, error, run, refresh: () => start(user.isLogin) };
}
""")

routes = []


def page(key, label, body, script):
    routes.append({
        'path': f'pages/{name}/{key}',
        'style': {'navigationStyle': 'custom', 'navigationBarTitleText': label},
        'meta': {'auth': True, 'title': label, 'group': title,
                 'backFallback': '/pages/index/user' if key == 'list' else f'/pages/{name}/list'},
    })
    write(pages / f'{key}.vue', f"""
<template>
  <s-layout title="{label}" :onShareAppMessage="false">
    <view class="ss-p-30">
      <s-primary-button v-if="!ready" @activate="showAuthModal()">登录后继续</s-primary-button>
      <template v-else>
        <view v-if="error" role="alert" class="ss-m-b-20">{{{{ error }}}}</view>
{body.rstrip()}
      </template>
    </view>
  </s-layout>
</template>

<script setup>
  import {{ ref }} from 'vue';
  import {{ showAuthModal }} from '@/sheep/hooks/useModal';
  import api from '@/sheep/api/__NAME__';
  import {{ usePage }} from './usePage';
{script.rstrip()}
</script>
""")


page('list', '我的' + title, """
        <button v-for="item in items" :key="item.id" class="ss-reset-button ss-p-20"
          @tap="sheep.$router.go('/pages/__NAME__/detail', { id: item.id })">
          {{ item.content }}
        </button>
        <view v-if="busy">正在加载…</view>
        <button v-else-if="error || more" class="ss-reset-button ss-p-20" @tap="load">
          {{ error ? '重试' : '加载更多' }}
        </button>
        <view v-else-if="!items.length">暂无__TITLE__记录</view>
        <s-primary-button @activate="sheep.$router.go('/pages/__NAME__/create')">提交__TITLE__</s-primary-button>
""", """
  import sheep from '@/sheep';
  import { onUnload } from '@dcloudio/uni-app';

  const items = ref([]);
  const more = ref(false);
  let pageNo = 1;
  const { ready, busy, error, run, refresh } = usePage('list', reset, load);

  function reset() {
    items.value = [];
    more.value = false;
    pageNo = 1;
  }

  function load() {
    run(() => api.page(pageNo), ({ list, total }) => {
      items.value.push(...list);
      more.value = list.length > 0 && items.value.length < total;
      pageNo++;
    });
  }

  uni.$on('__NAME__-created', refresh);
  onUnload(() => uni.$off('__NAME__-created', refresh));
""")

page('detail', title + '详情', """
        <view v-if="busy">正在加载…</view>
        <view v-else-if="item">{{ item.content }}</view>
        <button v-else-if="error && id" class="ss-reset-button ss-p-20" @tap="load">重试</button>
""", """
  const item = ref(null);
  const id = ref(0);
  const { ready, busy, error, run } = usePage('detail', () => { item.value = null; }, (params) => {
    const value = Number(params.id);
    id.value = Number.isSafeInteger(value) && value > 0 ? value : 0;
    if (id.value) load();
    else error.value = '无效的__TITLE__编号';
  });

  function load() {
    run(() => api.detail(id.value), (data) => { item.value = data; });
  }
""")

page('create', '提交' + title, """
        <label for="content">__TITLE__内容</label>
        <textarea id="content" v-model="content" :maxlength="1000" :disabled="busy"
          placeholder="请填写__TITLE__内容" @input="error = ''" />
        <s-primary-button :loading="busy" :disabled="!content.trim()" @activate="submit">提交__TITLE__</s-primary-button>
""", """
  import sheep from '@/sheep';

  const content = ref('');
  let last;
  const { ready, busy, error, run } = usePage('create', () => {
    last = null;
    content.value = '';
  });

  function submit() {
    const text = content.value.trim();
    if (!text || busy.value) return;
    if (last?.content !== text) {
      last = { content: text, requestId: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2) };
    }
    run(() => api.create(last), () => {
      const stack = getCurrentPages();
      if (stack[stack.length - 2]?.route === 'pages/__NAME__/list') {
        uni.$emit('__NAME__-created');
        sheep.$router.back();
      } else {
        sheep.$router.redirect('/pages/__NAME__/list');
      }
      uni.showToast({ title: '提交成功', icon: 'success' });
    });
  }
""")

write(pages / 'routes.json', json.dumps(routes, ensure_ascii=False, indent=2))
write(pages / 'README.md', """
# __TITLE__接入

将 routes.json 的三个对象加入 muchen-app/pages.json 的 pages 数组。入口使用
sheep.$router.go('/pages/__NAME__/list')，直达详情需传正整数 id。

## 约定接口

以下路径相对 /app-api，响应按 CommonResult 包装。需在服务端实现接口与登录会员、租户隔离。

- GET /__NAME__/page?pageNo=1&pageSize=10 返回 {list, total}，按最新提交排序。
- GET /__NAME__/get?id=1 返回 {id, content}，只能读取本人记录。
- POST /__NAME__/create 接收 {content, requestId}，返回数字编号。同一租户、会员与 requestId 只写入一次。

如需后台查询，在菜单上注册 __NAME__:record:query，管理端接口使用
@PreAuthorize("@ss.hasPermission('__NAME__:record:query')")，按钮使用
v-hasPermi="['__NAME__:record:query']"。只将权限分配给需要的角色。

## 验收清单

- 退出登录后直达详情，登录完成后应打开原编号。切换账号不得保留上一位会员的内容。
- 使用两个会员验证隔离，会员乙看不到会员甲的列表和详情。
- 验证空列表、翻页、网络失败后重试和无效详情编号。
- 空白内容不可提交。模拟双击、断网重试后仅产生一条记录，返回列表能看到新记录。
""")
print(f'已生成 {pages} 与 {api}，请按 {pages / "README.md"} 接入路由并实现后端接口。')
