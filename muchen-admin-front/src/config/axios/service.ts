import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

import { ElMessage, ElNotification } from 'element-plus'
import qs from 'qs'
import { config } from '@/config/axios/config'
import {
  getAccessToken,
  getRefreshToken,
  getTenantId,
  getVisitTenantId,
  removeToken,
  getSessionId,
  replaceToken
} from '@/utils/auth'
import errorCode from './errorCode'

import { resetRouter } from '@/router'
import { deleteUserCache } from '@/hooks/web/useCache'
import { ApiEncrypt } from '@/utils/encrypt'

const tenantEnable = import.meta.env.VITE_APP_TENANT_ENABLE
const { result_code, base_url, request_timeout } = config

export const isRelogin = { show: false }
type SessionRequest = InternalAxiosRequestConfig & { sessionId?: number; retried?: boolean }
let refreshing: { sessionId: number; promise: Promise<void> } | undefined
const publicAuthPath =
  /^\/?system\/auth\/(login|sms-login|social-login|register|refresh-token)(?:\?|$)/

// 创建axios实例
const service: AxiosInstance = axios.create({
  baseURL: base_url, // api 的 base_url
  timeout: request_timeout, // 请求超时时间
  withCredentials: false, // 禁用 Cookie 等信息
  // 自定义参数序列化函数
  paramsSerializer: (params) => {
    return qs.stringify(params, { allowDots: true })
  }
})

// request拦截器
service.interceptors.request.use(
  (config: SessionRequest) => {
    const isToken = config.headers.isToken !== false && !publicAuthPath.test(config.url || '')
    if (config.sessionId !== undefined && config.sessionId !== getSessionId()) {
      throw new Error('登录会话已变更')
    }
    if (getAccessToken() && isToken) {
      config.sessionId = getSessionId()
      config.headers.Authorization = 'Bearer ' + getAccessToken()
    }
    // 设置租户
    if (tenantEnable && tenantEnable === 'true') {
      const tenantId = getTenantId()
      if (tenantId) config.headers['tenant-id'] = tenantId
      // 只有登录时，才设置 visit-tenant-id 访问租户
      const visitTenantId = getVisitTenantId()
      if (config.headers.Authorization && visitTenantId) {
        config.headers['visit-tenant-id'] = visitTenantId
      }
    }
    const method = config.method?.toUpperCase()
    // 防止 GET 请求缓存
    if (method === 'GET') {
      config.headers['Cache-Control'] = 'no-cache'
      config.headers['Pragma'] = 'no-cache'
    }
    // 自定义参数序列化函数
    else if (method === 'POST') {
      const contentType = config.headers['Content-Type'] || config.headers['content-type']
      if (contentType === 'application/x-www-form-urlencoded') {
        if (config.data && typeof config.data !== 'string') {
          config.data = qs.stringify(config.data)
        }
      }
    }
    // 是否 API 加密
    if (config.headers.isEncrypt && !config.retried) {
      try {
        // 加密请求数据
        if (config.data) {
          config.data = ApiEncrypt.encryptRequest(config.data)
          // 设置加密标识头
          config.headers[ApiEncrypt.getEncryptHeader()] = 'true'
        }
      } catch (error) {
        console.error('请求数据加密失败:', error)
        throw error
      }
    }
    return config
  },
  (error: AxiosError) => {
    // Do something with request error
    console.log(error) // for debug
    return Promise.reject(error)
  }
)

// response 拦截器
service.interceptors.response.use(
  async (response: AxiosResponse<any>) => {
    let { data } = response
    const config: SessionRequest = response.config
    if (config.sessionId !== undefined && config.sessionId !== getSessionId()) {
      throw new Error('登录会话已变更')
    }
    if (!data) {
      // 返回“[HTTP]请求没有返回值”;
      throw new Error()
    }

    // 检查是否需要解密响应数据
    const encryptHeader = ApiEncrypt.getEncryptHeader()
    const isEncryptResponse =
      response.headers[encryptHeader] === 'true' ||
      response.headers[encryptHeader.toLowerCase()] === 'true'
    if (isEncryptResponse && typeof data === 'string') {
      try {
        // 解密响应数据
        data = ApiEncrypt.decryptResponse(data)
      } catch (error) {
        console.error('响应数据解密失败:', error)
        throw new Error('响应数据解密失败: ' + (error as Error).message)
      }
    }

    const { t } = useI18n()
    // 未设置状态码则默认成功状态
    // 二进制数据则直接返回，例如说 Excel 导出
    if (
      response.request.responseType === 'blob' ||
      response.request.responseType === 'arraybuffer'
    ) {
      // 注意：如果导出的响应为 json，说明可能失败了，不直接返回进行下载
      if (!String(response.headers['content-type']).includes('application/json')) {
        return response.data
      }
      data = await new Response(response.data).json()
    }
    const code = data.code ?? result_code
    // 获取错误信息
    const msg = data.msg || errorCode[code] || errorCode['default']
    if (code === 401) {
      return retryAfterUnauthorized(config, msg)
    } else if (code === 500) {
      ElMessage.error(t('sys.api.errMsg500'))
      return Promise.reject(new Error(msg))
    } else if (code === 901) {
      ElMessage.error({
        offset: 300,
        dangerouslyUseHTMLString: true,
        message:
          '<div>' +
          t('sys.api.errMsg901') +
          '</div>' +
          '<div> &nbsp; </div>' +
          '<div>请检查后端服务、数据库和 Redis 是否已按本地文档启动</div>' +
          '<div> &nbsp; </div>' +
          '<div>5 分钟搭建本地环境</div>'
      })
      return Promise.reject(new Error(msg))
    } else if (code !== 0 && code !== 200) {
      ElNotification.error({ title: msg })
      return Promise.reject(new Error(msg))
    } else {
      return data
    }
  },
  (error: AxiosError) => {
    if (error.response?.status === 401 && error.config) {
      return retryAfterUnauthorized(error.config)
    }
    let { message } = error
    const { t } = useI18n()
    if (message === 'Network Error') {
      message = t('sys.api.errorMessage')
    } else if (message.includes('timeout')) {
      message = t('sys.api.apiTimeoutMessage')
    } else if (message.includes('Request failed with status code')) {
      message = t('sys.api.apiRequestFailed') + message.substr(message.length - 3)
    }
    ElMessage.error(message)
    return Promise.reject(error)
  }
)

// 一次登录共享一个刷新请求。失败时所有等待者一起拒绝，不能重新发送写操作。
const renewSession = async (sessionId: number) => {
  const refreshToken = getRefreshToken()
  if (!refreshToken) throw new Error('登录已失效')
  const { data } = await axios.post(base_url + '/system/auth/refresh-token', null, {
    params: { refreshToken },
    timeout: request_timeout,
    headers: tenantEnable === 'true' ? { 'tenant-id': getTenantId() } : {}
  })
  if (getSessionId() !== sessionId || getRefreshToken() !== refreshToken) {
    throw new Error('登录会话已变更')
  }
  if (![0, 200].includes(data.code) || !data.data?.accessToken || !data.data?.refreshToken) {
    throw new Error(data.msg || '刷新登录失败')
  }
  replaceToken(data.data)
}

const retryAfterUnauthorized = async (request: SessionRequest, message = '登录已失效') => {
  const { sessionId } = request
  if (sessionId === undefined) {
    ElMessage.error(message)
    throw new Error(message)
  }
  if (getSessionId() !== sessionId) throw new Error('登录会话已变更')
  if (request.retried) return expireSession(sessionId)

  // 首次请求的 401 可能晚于其他请求的刷新结果到达。
  if (request.headers.Authorization === 'Bearer ' + getAccessToken()) {
    if (refreshing?.sessionId !== sessionId) {
      const promise = renewSession(sessionId)
        .catch(() => expireSession(sessionId))
        .finally(() => {
          if (refreshing?.sessionId === sessionId) refreshing = undefined
        })
      refreshing = { sessionId, promise }
    }
    await refreshing.promise
  }
  request.retried = true
  return service(request)
}

const expireSession = (sessionId: number): never => {
  if (getSessionId() === sessionId) {
    removeToken()
    deleteUserCache()
    resetRouter()
    // 权限初始化期间由路由守卫负责跳转，保留原始目标地址。
    if (!isRelogin.show && !window.location.pathname.endsWith('/login')) {
      const base = import.meta.env.VITE_BASE_PATH
      const path = window.location.pathname.slice(base.length - 1)
      const redirect = path + window.location.search + window.location.hash
      window.location.replace(base + 'login?redirect=' + encodeURIComponent(redirect))
    }
  }
  throw new Error(useI18n().t('sys.api.timeoutMessage'))
}

export { service }
