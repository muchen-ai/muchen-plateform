import request from '@/config/axios'

export interface AppConfigForm {
  name: string
  logo: string
  cdnUrl: string
  share: {
    methods: string[]
    title: string
    image: string
    desc: string
    linkAddress: string
  }
  theme: { primaryColor: string }
  agreements: { userAgreement: string; privacyPolicy: string; aboutUs: string }
}

export interface AppConfigVO extends AppConfigForm {
  version?: string
  tenantId?: number
}

export const getAppConfig = () => request.get<AppConfigVO>({ url: '/app/config/get' })

export const updateAppConfig = (data: AppConfigForm) =>
  request.put<boolean>({ url: '/app/config/update', data })
