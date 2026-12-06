'use server'

import { redirect } from 'next/navigation'
import { configured } from '../../lib/client'
import { serverClient } from '../../lib/supabase'

export async function changeCardBalance(form) {
  if (!configured()) redirect('/giris')
  const client = await serverClient(true)
  const { data: auth } = await client.auth.getClaims()
  if (!auth?.claims?.sub) redirect('/giris')
  const amount = form.get('amount')
  const request = form.get('request')
  if (!['5000', '10000', '20000', '-3500'].includes(amount) ||
      typeof request !== 'string' || !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(request)) {
    redirect('/panel?gorunum=kart&kart=hata#ogrenci-karti')
  }
  const { data, error } = await client.rpc('portal_demo_card_transaction', { p_request: request, p_amount: Number(amount) })
  const status = error || !['tamam', 'yetersiz'].includes(data) ? 'hata' : data
  redirect(`/panel?gorunum=kart&kart=${status}#ogrenci-karti`)
}
