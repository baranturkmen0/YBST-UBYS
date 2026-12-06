import { redirect } from 'next/navigation'
import { configured } from '../../lib/client'
import { serverClient } from '../../lib/supabase'
import { login } from './actions'

export default async function Login({ searchParams }) {
  const ready = configured()
  if (ready) {
    const client = await serverClient()
    const { data } = await client.auth.getClaims()
    if (data?.claims?.sub) redirect('/panel')
  }
  const { durum } = await searchParams
  return (
    <main className="login">
      <section className="card">
        <h1>Öğrenci girişi</h1>
        <p>Derslerini ve sınav notlarını görmek için giriş yap.</p>
        {!ready && <p role="status">Supabase bağlantısı kurulunca giriş açılacak.</p>}
        {durum === 'gecersiz' && <p role="alert">Giriş başarısız. E-posta adresini ve şifreni kontrol et.</p>}
        <form action={login}>
          <label>E-posta<input name="email" type="email" autoComplete="username" required /></label>
          <label>Şifre<input name="password" type="password" autoComplete="current-password" required /></label>
          <button disabled={!ready}>Giriş yap</button>
        </form>
      </section>
    </main>
  )
}
