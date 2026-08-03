import request from '@/config/axios'

export type EcoMcpState = 'RUNNING' | 'STOPPED' | 'UNAVAILABLE'

export interface EcoMcpStatusVO {
  serviceId: string
  serviceName: string
  state: EcoMcpState
  changedAt?: string
}

export const getMcpStatus = () => request.get<EcoMcpStatusVO>({ url: '/eco/mcp/status' })

export const startMcp = () => request.post<EcoMcpStatusVO>({ url: '/eco/mcp/start' })

export const stopMcp = () => request.post({ url: '/eco/mcp/stop' })
