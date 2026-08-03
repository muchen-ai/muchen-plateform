import request from '@/config/axios'

export interface EcoTemplateVO {
  id?: number
  issuingDeptId?: number
  name: string
  frequency: string
  aggregateEnabled: boolean
  status: number
  description?: string
  remark?: string
}

export interface EcoTemplateFieldVO {
  id?: number
  templateId: number
  indicatorId: number
  aggregateRule: string
  aggregateFixedValue?: number
  sort: number
  required: boolean
}

export const getTemplatePage = (params: any) => request.get({ url: '/eco/template/page', params })
export const getTemplate = (id: number) => request.get<EcoTemplateVO>({ url: '/eco/template/get?id=' + id })
export const createTemplate = (data: EcoTemplateVO) => request.post({ url: '/eco/template/create', data })
export const updateTemplate = (data: EcoTemplateVO) => request.put({ url: '/eco/template/update', data })
export const deleteTemplate = (id: number) => request.delete({ url: '/eco/template/delete?id=' + id })
export const copyTemplate = (id: number) => request.post<number>({ url: '/eco/template/copy?id=' + id })
export const getTemplateFields = (templateId: number) =>
  request.get<EcoTemplateFieldVO[]>({ url: '/eco/template/fields?templateId=' + templateId })
export const saveTemplateField = (data: EcoTemplateFieldVO) => request.post({ url: '/eco/template/field/save', data })
export const deleteTemplateField = (id: number) => request.delete({ url: '/eco/template/field/delete?id=' + id })
