function base64Url(texto: string): string {
  const binario = String.fromCharCode(...new TextEncoder().encode(texto))
  return btoa(binario).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function criarToken(payload: Record<string, unknown>): string {
  const cabecalho = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  return `${cabecalho}.${base64Url(JSON.stringify(payload))}.assinatura`
}

export function tokenDoPerfil(perfil: string, email = 'ana@exemplo.com'): string {
  return criarToken({ sub: 1, email, role: perfil, exp: Math.floor(Date.now() / 1000) + 3600 })
}
