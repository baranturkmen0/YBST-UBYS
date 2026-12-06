import { NextResponse } from 'next/server'
import { configured, supabase } from './lib/client'

export async function proxy(request) {
  let response = NextResponse.next({ request })
  if (!configured()) return response

  const client = supabase({
    getAll: () => request.cookies.getAll(),
    setAll(values, headers) {
      for (const { name, value } of values) request.cookies.set(name, value)
      response = NextResponse.next({ request })
      for (const { name, value, options } of values) response.cookies.set(name, value, options)
      for (const [name, value] of Object.entries(headers ?? {})) response.headers.set(name, value)
    },
  })
  await client.auth.getClaims()
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = { matcher: ['/giris', '/panel/:path*', '/api/notlar', '/api/transkript'] }
