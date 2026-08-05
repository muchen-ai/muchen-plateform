import request from '@/config/axios'

export interface EcoReportDataVO {
  id?: number
  taskId: number
  taskFieldId: number
  value?: string
  forecastValue?: string
  note?: string
  filledBy?: number
  filledAt?: string
}

export interface EcoReportAttachmentVO {
  id: number
  taskId: number
  fileId: number
  fileName: string
  fileSize: number
  fileType?: string
  uploadedBy?: number
  uploadedAt?: string
}

export interface EcoMobileTaskDetailVO {
  task?: { id?: number; status?: number }
  fields: Array<Record<string, any>>
  reports: EcoReportDataVO[]
  attachments: EcoReportAttachmentVO[]
}

export interface EcoReportIntakeRowReq {
  taskFieldId: number
  value?: string
  forecastValue?: string
  note?: string
}

export interface EcoReportIntakeRowVO extends EcoReportIntakeRowReq {
  indicatorName?: string
  indicatorCode?: string
  unit?: string
}

export interface EcoReportIntakePreviewVO {
  taskId: number
  totalRows: number
  validRows: number
  valid: boolean
  rows: EcoReportIntakeRowVO[]
  errors: string[]
}

export const getMyTaskPage = (params: any) => request.get({ url: '/eco/mobile/report/my-task-page', params })
export const getMyTaskDetail = (taskId: number) => request.get<EcoMobileTaskDetailVO>({ url: '/eco/mobile/report/get?taskId=' + taskId })
export const saveMyDraft = (data: EcoReportDataVO) => request.post({ url: '/eco/mobile/report/save', data })
export const submitMyReport = (taskId: number) => request.post({ url: '/eco/mobile/report/submit?taskId=' + taskId })
export const getMyTaskAttachments = (taskId: number) =>
  request.get<EcoReportAttachmentVO[]>({ url: '/eco/mobile/report/attachment/list?taskId=' + taskId })
export const uploadMyAttachment = (taskId: number, file: File) =>
  request.upload({ url: '/eco/mobile/report/attachment/upload?taskId=' + taskId, data: { file } })
export const deleteMyAttachment = (id: number) =>
  request.delete({ url: '/eco/mobile/report/attachment/delete?id=' + id })

export const getTaskReports = (taskId: number) => request.get<EcoReportDataVO[]>({ url: '/eco/report/list?taskId=' + taskId })
export const getTaskFields = (taskId: number) => request.get({ url: '/eco/task/fields?taskId=' + taskId })
export const saveDraft = (data: EcoReportDataVO) => request.post({ url: '/eco/report/save', data })
export const submitReport = (taskId: number) => request.post({ url: '/eco/report/submit?taskId=' + taskId })
export const previewIntake = (data: { taskId: number; rows: EcoReportIntakeRowReq[] }) =>
  request.post<EcoReportIntakePreviewVO>({ url: '/eco/report/intake/preview', data })
export const confirmIntake = (data: { taskId: number; rows: EcoReportIntakeRowReq[] }) =>
  request.post({ url: '/eco/report/intake/confirm', data })
export const previewIntakeFile = (taskId: number, file: File) =>
  request.upload<EcoReportIntakePreviewVO>({
    url: `/eco/report/intake-file/preview?taskId=${taskId}`,
    data: { file }
  })
export const getTaskAttachments = (taskId: number) =>
  request.get<EcoReportAttachmentVO[]>({ url: '/eco/report/attachment/list?taskId=' + taskId })
export const uploadAttachment = (taskId: number, file: File) =>
  request.upload({ url: '/eco/report/attachment/upload?taskId=' + taskId, data: { file } })
export const deleteAttachment = (id: number) =>
  request.delete({ url: '/eco/report/attachment/delete?id=' + id })
