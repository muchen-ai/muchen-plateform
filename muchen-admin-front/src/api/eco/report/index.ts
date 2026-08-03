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

export const getTaskReports = (taskId: number) => request.get<EcoReportDataVO[]>({ url: '/eco/report/list?taskId=' + taskId })
export const getTaskFields = (taskId: number) => request.get({ url: '/eco/task/fields?taskId=' + taskId })
export const saveDraft = (data: EcoReportDataVO) => request.post({ url: '/eco/report/save', data })
export const submitReport = (taskId: number) => request.post({ url: '/eco/report/submit?taskId=' + taskId })
export const getTaskAttachments = (taskId: number) =>
  request.get<EcoReportAttachmentVO[]>({ url: '/eco/report/attachment/list?taskId=' + taskId })
export const uploadAttachment = (taskId: number, file: File) =>
  request.upload({ url: '/eco/report/attachment/upload?taskId=' + taskId, data: { file } })
export const deleteAttachment = (id: number) =>
  request.delete({ url: '/eco/report/attachment/delete?id=' + id })
