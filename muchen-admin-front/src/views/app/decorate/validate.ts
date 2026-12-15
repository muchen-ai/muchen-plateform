const components = new Set([
  'SearchBar',
  'NoticeBar',
  'MenuSwiper',
  'MenuList',
  'MenuGrid',
  'Popover',
  'FloatingActionButton',
  'ImageBar',
  'Carousel',
  'TitleBar',
  'MagicCube',
  'VideoPlayer',
  'Divider',
  'HotZone',
  'PromotionArticle'
])
const tabs = ['/pages/index/index', '/pages/index/user']
const routes = new Set([
  ...tabs,
  '/pages/index/login',
  '/pages/index/page',
  '/pages/user/info',
  '/pages/feedback/create',
  '/pages/feedback/list',
  '/pages/feedback/detail',
  '/pages/public/webview',
  '/pages/public/richtext',
  '/pages/public/setting',
  '/pages/public/error'
])

const isObject = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const validLink = (url: unknown, feedbackEnabled: boolean) => {
  if (typeof url !== 'string') return false
  if (url.startsWith('https://')) {
    try {
      const parsed = new URL(url)
      return !parsed.username && !parsed.password
    } catch {
      return false
    }
  }
  return routes.has(url.split('?')[0]) && (feedbackEnabled || !url.startsWith('/pages/feedback/'))
}

function checkLinks(value: unknown, path: string, feedbackEnabled: boolean, depth = 0) {
  if (depth >= 16) throw new Error(`${path} 嵌套层级超过限制`)
  if (Array.isArray(value)) {
    value.forEach((item, i) => checkLinks(item, `${path}[${i}]`, feedbackEnabled, depth + 1))
  } else if (isObject(value)) {
    for (const [key, item] of Object.entries(value)) {
      if (key === 'url' && !validLink(item, feedbackEnabled)) {
        throw new Error(`${path}.url 请使用已注册的页面路径或 HTTPS 地址`)
      }
      if (key !== 'url') checkLinks(item, `${path}.${key}`, feedbackEnabled, depth + 1)
    }
  }
}

function checkTabs(tabBar: unknown) {
  if (!isObject(tabBar) || !Array.isArray(tabBar.items) || tabBar.items.length !== tabs.length) {
    throw new Error('property.tabBar.items 必须包含首页和我的两项')
  }
  const seen = new Set<string>()
  for (const [index, item] of tabBar.items.entries()) {
    if (!tabs.includes(item?.url) || seen.has(item.url)) {
      throw new Error(`property.tabBar.items[${index}].url 必须为不重复的底部页面路径`)
    }
    if (typeof item.text !== 'string' || !item.text.trim()) {
      throw new Error(`property.tabBar.items[${index}].text 不能为空`)
    }
    seen.add(item.url)
  }
}

function checkComponent(item: unknown, i: number) {
  const path = `home.components[${i}]`
  if (!isObject(item) || typeof item.id !== 'string' || !components.has(item.id)) {
    throw new Error(`${path}.id 不是已注册的组件`)
  }
  const { id, property } = item
  if (!isObject(property) || ('style' in property && !isObject(property.style))) {
    throw new Error(`${path}.property 和 style 必须为对象`)
  }
  const menu = ['MenuList', 'MenuGrid', 'MenuSwiper', 'FloatingActionButton'].includes(id)
  const list = menu || ['Popover', 'MagicCube', 'HotZone'].includes(id)
  const field = list ? 'list' : id === 'NoticeBar' ? 'contents' : id === 'Carousel' ? 'items' : ''
  if (field) {
    const items = property[field]
    if (!Array.isArray(items) || !items.length || !items.every(isObject)) {
      throw new Error(`${path}.property.${field} 必须为非空对象数组`)
    }
    if (id === 'NoticeBar') {
      const invalid = items.findIndex((entry) => typeof entry.text !== 'string' || !entry.text.trim())
      if (invalid !== -1) throw new Error(`${path}.property.contents[${invalid}].text 不能为空`)
    }
    if (menu && items.some((entry) => !entry.url)) {
      throw new Error(`${path}.property.list 中每一项都需要 url`)
    }
  }
  if (
    id === 'MenuSwiper' &&
    [property.row, property.column].some(
      (value) => typeof value !== 'number' || !Number.isInteger(value) || value < 1
    )
  ) {
    throw new Error(`${path}.property 的 row 和 column 必须为正整数`)
  }
}

export function parseTemplate(json: string, feedbackEnabled: boolean) {
  let data: unknown
  try {
    data = JSON.parse(json)
  } catch (error) {
    throw new Error('JSON 语法错误，' + (error as Error).message)
  }
  if (!isObject(data) || !isObject(data.property) || !isObject(data.home)) {
    throw new Error('请填写 property 和 home，两个字段都必须是对象')
  }
  if (Object.keys(data).some((key) => key !== 'property' && key !== 'home')) {
    throw new Error('只能编辑 property 和 home，其他字段由系统保留')
  }
  const { property, home } = data
  if ('tabBar' in property) checkTabs(property.tabBar)
  if (Object.keys(home).length) {
    if (!Array.isArray(home.components)) throw new Error('非空首页需要 home.components 数组')
    home.components.forEach(checkComponent)
    checkLinks(home, 'home', feedbackEnabled)
    for (const key of ['page', 'navigationBar']) {
      if (key in home && !isObject(home[key])) throw new Error(`home.${key} 必须为对象`)
    }
  }
  return { property, home }
}
