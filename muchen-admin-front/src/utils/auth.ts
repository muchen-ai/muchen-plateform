import { useCache, CACHE_KEY } from '@/hooks/web/useCache'
import { TokenType } from '@/api/login/types'

const { wsCache } = useCache()

const AccessTokenKey = 'ACCESS_TOKEN'
const RefreshTokenKey = 'REFRESH_TOKEN'

// 获取token
export const getAccessToken = () => {
  // 此处与TokenKey相同，此写法解决初始化时Cookies中不存在TokenKey报错
  const accessToken = wsCache.get(AccessTokenKey)
  return accessToken ? accessToken : wsCache.get('ACCESS_TOKEN')
}

// 刷新token
export const getRefreshToken = () => {
  return wsCache.get(RefreshTokenKey)
}

// 同一登录会话内轮换访问令牌，登录和退出则使旧请求失效。
let sessionId = 0
export const getSessionId = () => sessionId

export const setToken = (token: TokenType) => {
  sessionId++
  replaceToken(token)
}

export const replaceToken = (token: TokenType) => {
  wsCache.set(RefreshTokenKey, token.refreshToken)
  wsCache.set(AccessTokenKey, token.accessToken)
}

// 删除token
export const removeToken = () => {
  sessionId++
  wsCache.delete(AccessTokenKey)
  wsCache.delete(RefreshTokenKey)
}

/** 格式化token（jwt格式） */
export const formatToken = (token: string): string => {
  return 'Bearer ' + token
}
// ========== 账号相关 ==========

/** 获取当前登录用户编号 */
export const getCurrentUserId = (): number => {
  const user = wsCache.get(CACHE_KEY.USER)?.user
  return Number(user?.id) || 0
}

export type LoginFormType = {
  tenantName: string
  username: string
  rememberMe: boolean
}

export const getLoginForm = (): LoginFormType | null => wsCache.get(CACHE_KEY.LoginForm)

export const setLoginForm = ({ tenantName, username, rememberMe }: LoginFormType) => {
  wsCache.set(CACHE_KEY.LoginForm, { tenantName, username, rememberMe }, { exp: 30 * 24 * 60 * 60 })
}

// 首次加载时清理旧版本缓存的加密密码和验证码，即使用户已经登录。
const cachedForm = getLoginForm()
if (
  cachedForm &&
  typeof cachedForm === 'object' &&
  ('password' in cachedForm || 'captchaVerification' in cachedForm)
) {
  setLoginForm(cachedForm)
}

export const removeLoginForm = () => {
  wsCache.delete(CACHE_KEY.LoginForm)
}

// ========== 租户相关 ==========

export const getTenantId = () => {
  return wsCache.get(CACHE_KEY.TenantId)
}

export const setTenantId = (tenantId: number) => {
  wsCache.set(CACHE_KEY.TenantId, tenantId)
}

export const getVisitTenantId = () => {
  return wsCache.get(CACHE_KEY.VisitTenantId)
}

export const setVisitTenantId = (visitTenantId: number) => {
  wsCache.set(CACHE_KEY.VisitTenantId, visitTenantId)
}
