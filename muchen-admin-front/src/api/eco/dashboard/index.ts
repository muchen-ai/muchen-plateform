import request from '@/config/axios'

export interface EcoDashboardIndicatorVO {
  id?: number
  name: string
  code: string
  unit?: string
  dataType?: string
  deptName?: string
  status?: number
}

export interface EcoDashboardDepartmentVO {
  id: number
  name: string
  indicatorCount?: number
  taskCount?: number
  submittedTaskCount?: number
  completionRate?: string
}

export interface EcoDashboardOverviewVO {
  periodValue: string
  indicatorCount: number
  departmentCount: number
  taskCount: number
  submittedTaskCount: number
  completionRate: string
  insight?: string
  headlineIndicators: EcoDashboardIndicatorVO[]
  departments: EcoDashboardDepartmentVO[]
}

export const getOverview = (periodValue: string) =>
  request.get<EcoDashboardOverviewVO>({ url: '/eco/mobile/overview', params: { periodValue } })
