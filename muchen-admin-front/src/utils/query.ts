type QueryValue = string | number | boolean | null | undefined | QueryValue[] | Record<string, any>

const appendValue = (params: URLSearchParams, key: string, value: QueryValue, allowDots: boolean) => {
  if (value === undefined || value === null) {
    return
  }
  if (Array.isArray(value)) {
    value.forEach((item) => appendValue(params, key, item, allowDots))
    return
  }
  if (typeof value === 'object') {
    Object.entries(value).forEach(([childKey, childValue]) => {
      const nextKey = allowDots ? `${key}.${childKey}` : `${key}[${childKey}]`
      appendValue(params, nextKey, childValue as QueryValue, allowDots)
    })
    return
  }
  params.append(key, String(value))
}

export const queryStringify = (
  data: Record<string, QueryValue>,
  options: { allowDots?: boolean } = {}
) => {
  const params = new URLSearchParams()
  Object.entries(data || {}).forEach(([key, value]) => {
    appendValue(params, key, value, options.allowDots === true)
  })
  return params.toString()
}

export const queryParse = (query: string) => {
  const params = new URLSearchParams(query.startsWith('?') ? query.slice(1) : query)
  const result: Record<string, string | string[]> = {}
  params.forEach((value, key) => {
    const current = result[key]
    if (Array.isArray(current)) {
      current.push(value)
    } else if (current !== undefined) {
      result[key] = [current, value]
    } else {
      result[key] = value
    }
  })
  return result
}
