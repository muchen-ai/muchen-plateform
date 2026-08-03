import request from '@/config/axios'

export interface EcoIndicatorVO {
  id?: number
  parentId?: number
  name: string
  code: string
  unit?: string
  dataType: string
  deptId?: number
  minValue?: number
  maxValue?: number
  sort: number
  status: number
  level?: number
}

export interface EcoIndicatorImportPreviewVO {
  total: number
  validCount: number
  errorCount: number
  validRows: EcoIndicatorVO[]
  errors: Array<{ rowNumber: number; code?: string; message: string }>
}

export const getIndicatorPage = (params: any) =>
  request.get({ url: '/eco/indicator/page', params })
export const getIndicator = (id: number) =>
  request.get<EcoIndicatorVO>({ url: '/eco/indicator/get?id=' + id })
export const createIndicator = (data: EcoIndicatorVO) =>
  request.post({ url: '/eco/indicator/create', data })
export const updateIndicator = (data: EcoIndicatorVO) =>
  request.put({ url: '/eco/indicator/update', data })
export const deleteIndicator = (id: number) =>
  request.delete({ url: '/eco/indicator/delete?id=' + id })
export const previewIndicatorImport = (data: { rows: EcoIndicatorVO[] }) =>
  request.post<EcoIndicatorImportPreviewVO>({ url: '/eco/indicator/import-preview', data })
export const confirmIndicatorImport = (data: { rows: EcoIndicatorVO[] }) =>
  request.post<number>({ url: '/eco/indicator/import-confirm', data })
