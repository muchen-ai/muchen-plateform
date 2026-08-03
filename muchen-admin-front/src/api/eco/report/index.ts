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

export const getTaskReports = (taskId: number) => request.get<EcoReportDataVO[]>({ url: '/eco/report/list?taskId=' + taskId })
export const getTaskFields = (taskId: number) => request.get({ url: '/eco/task/fields?taskId=' + taskId })
export const saveDraft = (data: EcoReportDataVO) => request.post({ url: '/eco/report/save', data })
export const submitReport = (taskId: number) => request.post({ url: '/eco/report/submit?taskId=' + taskId })
