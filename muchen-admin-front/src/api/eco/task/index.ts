import request from '@/config/axios'

export interface EcoTaskVO {
  id?: number
  templateId?: number
  deptId?: number
  frequency: string
  periodValue: string
  status: number
  deadline: string
  description?: string
  reporterNote?: string
  reporterName?: string
  auditorName?: string
}

export const getTaskPage = (params: any) => request.get({ url: '/eco/task/page', params })
export const getTask = (id: number) => request.get<EcoTaskVO>({ url: '/eco/task/get?id=' + id })
export const createTask = (data: EcoTaskVO) => request.post({ url: '/eco/task/create', data })
export const getTaskFields = (taskId: number) => request.get({ url: '/eco/task/fields?taskId=' + taskId })
export const revokeTask = (id: number) => request.delete({ url: '/eco/task/revoke?id=' + id })
export const approveTask = (id: number) => request.post({ url: '/eco/task/approve?id=' + id })
export const returnTask = (id: number, returnReason: string) => request.post({ url: '/eco/task/return', data: { id, returnReason } })
