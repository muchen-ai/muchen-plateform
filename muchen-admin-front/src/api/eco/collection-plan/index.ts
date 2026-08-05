import request from '@/config/axios'

export interface EcoCollectionPlanVO {
  id?: number
  responsibilityId: number
  topicName?: string
  sourceDeptName?: string
  primaryIndicatorName?: string
  secondaryIndicatorName?: string
  frequency: string
  triggerMode?: string
  deadlineOffsetDays?: number
  autoGenerate?: boolean
  status?: number
}

export interface EcoTaskGenerateResult {
  generated: number
  skipped: number
  departmentCount: number
}

export const getCollectionPlanPage = (params: { pageNo: number; pageSize: number; frequency?: string; status?: number }) =>
  request.get({ url: '/eco/collection-plan/page', params })

export const saveCollectionPlan = (data: EcoCollectionPlanVO) =>
  request.post<number>({ url: '/eco/collection-plan/save', data })

export const generateCollectionTasks = (data: {
  templateId: number
  frequency: string
  periodValue: string
  deadline: string
}) => request.post<EcoTaskGenerateResult>({ url: '/eco/collection-plan/generate', data })
