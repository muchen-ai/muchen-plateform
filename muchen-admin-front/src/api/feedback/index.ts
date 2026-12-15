import request from '@/config/axios'

export interface Ticket {
  id: number
  memberId: number
  content: string
  status: 0 | 1 | 2
  reply?: string
  createTime: number
  updateTime: number
}

export interface TicketDetail extends Ticket {
  attachmentIds: number[]
}

export const getPage = (params: { pageNo: number; pageSize: number; status?: Ticket['status'] }) =>
  request.get<{ list: Ticket[]; total: number }>({ url: '/feedback/page', params })

export const getDetail = (id: number) =>
  request.get<TicketDetail>({ url: '/feedback/get', params: { id } })

export const getAttachment = (id: number) =>
  request.download<Blob>({ url: '/feedback/attachment', params: { id } })

export const accept = (id: number) =>
  request.put<boolean>({ url: '/feedback/accept', data: { id } })

export const reply = (id: number, reply: string) =>
  request.put<boolean>({ url: '/feedback/reply', data: { id, reply } })
