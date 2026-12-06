import { configured } from '../../../lib/client'
import { serverClient } from '../../../lib/supabase'
import { loadRecords } from '../../../lib/records'

export async function GET() {
  const headers = { 'Cache-Control': 'private, no-store' }
  if (!configured()) return Response.json({ hata: 'Bağlantı kurulmadı.' }, { status: 503, headers })
  const client = await serverClient(true)
  const { data } = await client.auth.getClaims()
  if (!data?.claims?.sub) return Response.json({ hata: 'Giriş gerekli.' }, { status: 401, headers })

  const records = await loadRecords(client)
  if (records.error) return Response.json({ hata: 'Notlar yüklenemedi.' }, { status: 500, headers })
  return Response.json(records.data, { headers })
}
