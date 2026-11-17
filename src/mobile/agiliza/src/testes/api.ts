import { AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'

export function respondendo(status: number, data: unknown = {}) {
  return jest.fn((config: InternalAxiosRequestConfig): Promise<AxiosResponse> => {
    const resposta = { status, statusText: '', data, headers: {}, config }
    if (status < 400) return Promise.resolve(resposta)
    return Promise.reject(new AxiosError('falhou', AxiosError.ERR_BAD_REQUEST, config, null, resposta))
  })
}
