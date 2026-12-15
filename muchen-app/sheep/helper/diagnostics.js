import { version } from '@/sheep/config';

// 诊断只记录路由、客户端版本和服务端追踪号。请求参数、令牌、错误正文可能含会员信息。
export function reportIssue(kind, response) {
  const page = getCurrentPages().slice(-1)[0]?.route || '';
  const traceId = response?.header?.['trace-id'] || response?.header?.['Trace-Id'];
  const details = {
    kind,
    version,
    page: page.split('?')[0],
    status: Number(response?.statusCode) || undefined,
    code: Number(response?.data?.code) || undefined,
    traceId: /^[\w-]{1,80}$/.test(traceId || '') ? traceId : undefined,
  };
  console.warn('[muchen-app]', details);
}
