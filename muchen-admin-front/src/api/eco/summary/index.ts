import request from '@/config/axios'

export interface EcoSummaryResultVO {
  id?: number
  templateId: number
  frequency?: string
  periodValue: string
  indicatorCode: string
  indicatorName: string
  unit?: string
  aggregateRule: string
  value?: number
  filledCount: number
  totalCount: number
  missingDepts?: string
  computedAt?: string
}

export const getSummaryResults = (templateId: number, periodValue: string) =>
  request.get<EcoSummaryResultVO[]>({ url: '/eco/summary/list', params: { templateId, periodValue } })

export const recomputeSummary = (templateId: number, periodValue: string) =>
  request.post({ url: '/eco/summary/recompute', params: { templateId, periodValue } })

export const exportSummary = (templateId: number, periodValue: string) =>
  request.download({ url: '/eco/summary/export-excel', params: { templateId, periodValue } })
