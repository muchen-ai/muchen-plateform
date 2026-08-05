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
  // upload() returns the Axios response for binary/multipart requests rather than
  // the normal request.post payload. Normalize it here so pages only depend on
  // the business response shape.
  const response = await request.upload<{ data?: EcoResponsibilityImportPreviewVO }>({
    url: '/eco/responsibility/import-preview-file',
    data: { file }
  })
  return response.data as unknown as EcoResponsibilityImportPreviewVO
}

export const previewResponsibilityImport = (data: { rows: EcoResponsibilityImportRowVO[] }) =>
  request.post<EcoResponsibilityImportPreviewVO>({ url: '/eco/responsibility/import-preview', data })

export const confirmResponsibilityImport = (data: {
  rows: EcoResponsibilityImportRowVO[]
  deptMappings: Record<string, number>
}) => request.post<number>({ url: '/eco/responsibility/import-confirm', data })
