import request from '@/config/axios'

export interface AppConfigVO {
  name: string
  logo?: string
  version?: string
  tenantId?: number
  cdnUrl?: string
  share?: {
    methods?: string[]
    title?: string
    image?: string
    desc?: string
    linkAddress?: string
  }
  theme?: Record<string, any>
}

export const getAppConfig = () => {
  return request.get<AppConfigVO>({ url: '/app/config/get' })
}

export const updateAppConfig = (data: Pick<AppConfigVO, 'name' | 'logo'>) => {
  return request.put({ url: '/app/config/update', data })
}
