import request from '@/config/axios'

export interface EcoResponsibilityVO {
  id?: number
  topicId?: number
  deptId?: number
  sourceDeptName?: string
  primaryIndicatorName: string
  secondaryIndicatorName?: string
  sourceType?: string
  updateRule?: string
  provisionMode?: string
  configStatus?: string
  leaderName?: string
  sectionOwnerName?: string
  staffName?: string
  contactPhone?: string
}

export interface EcoResponsibilityImportRowVO extends EcoResponsibilityVO {
  topicName: string
  deptName: string
}

export interface EcoResponsibilityImportPreviewVO {
  total: number
  validCount: number
  errorCount: number
  validRows: EcoResponsibilityImportRowVO[]
  errors: Array<{
    rowNumber: number
    deptName?: string
    primaryIndicatorName?: string
    message: string
  }>
}

export const getResponsibilityPage = (params: any) =>
  request.get({ url: '/eco/responsibility/page', params })

export const previewResponsibilityImportFile = async (file: File) => {
  return request.upload<EcoResponsibilityImportPreviewVO>({
    url: '/eco/responsibility/import-preview-file',
    data: { file }
  })
}

export const previewResponsibilityImport = (data: { rows: EcoResponsibilityImportRowVO[] }) =>
  request.post<EcoResponsibilityImportPreviewVO>({ url: '/eco/responsibility/import-preview', data })

export const confirmResponsibilityImport = (data: {
  rows: EcoResponsibilityImportRowVO[]
  deptMappings: Record<string, number>
}) => request.post<number>({ url: '/eco/responsibility/import-confirm', data })
