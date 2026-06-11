import request from '@/config/axios'

export interface AppDecorateTemplateVO {
  id?: number
  name: string
  used?: boolean
  property?: Record<string, any>
  home?: Record<string, any>
  user?: Record<string, any>
}

export const getAppDecorateTemplate = (id?: number) => {
  return request.get<AppDecorateTemplateVO>({
    url: '/app/decorate-template/get',
    params: id ? { id } : undefined
  })
}

export const updateAppDecorateTemplate = (data: AppDecorateTemplateVO) => {
  return request.put({ url: '/app/decorate-template/update', data })
}
