'use server'

import { redirect } from 'next/navigation'
import { configured } from '../../lib/client'
import { serverClient } from '../../lib/supabase'

export async function login(form) {
  if (!configured()) redirect('/giris?durum=kurulum')

  const email = form.get('email')
  const password = form.get('password')
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    redirect('/giris?durum=gecersiz')
  }

  const client = await serverClient(true)
  const { error } = await client.auth.signInWithPassword({ email: email.trim(), password })
  if (error) redirect('/giris?durum=gecersiz')
  redirect('/panel')
}

export async function logout() {
  if (!configured()) redirect('/giris')
  const client = await serverClient(true)
  const { error } = await client.auth.signOut({ scope: 'local' })
  redirect(error ? '/panel?durum=cikis' : '/giris')
}
