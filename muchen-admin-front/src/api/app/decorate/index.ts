import request from '@/config/axios'

export interface AppDecorateTemplateVO {
  id: number
  name: string
  version: number
  canRestore: boolean
  property: Record<string, unknown>
  home: Record<string, unknown>
  user: Record<string, unknown>
}

export const getAppDecorateTemplate = (id?: number) =>
  request.get<AppDecorateTemplateVO>({
    url: '/app/decorate-template/get',
    params: id ? { id } : undefined
  })

export const updateAppDecorateTemplate = (data: Omit<AppDecorateTemplateVO, 'canRestore'>) =>
  request.put<boolean>({ url: '/app/decorate-template/update', data })

export const restoreAppDecorateTemplate = (data: Pick<AppDecorateTemplateVO, 'id' | 'version'>) =>
  request.put<boolean>({ url: '/app/decorate-template/restore', data })
