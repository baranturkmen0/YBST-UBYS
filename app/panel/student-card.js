import { randomUUID } from 'node:crypto'
import { changeCardBalance } from './card-actions'

const money = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' })
const date = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Europe/Istanbul' })
const messages = { tamam: 'Kart işlemi kaydedildi.', yetersiz: 'Yemek için kart bakiyen yetersiz.', hata: 'Kart işlemi tamamlanamadı.' }

export default async function StudentCard({ client, student, status }) {
  const [balance, transactions] = await Promise.all([
    client.from('portal_card_balance').select('balance_kurus').maybeSingle(),
    client.from('portal_card_transactions').select('id,amount_kurus,created_at').order('id', { ascending: false }).limit(12),
  ])

  return (
    <section className="card service-section" id="ogrenci-karti">
      <h2>Öğrenci kartı</h2>
      <p>Demo bakiye ile yemek ödemesi yapabilirsin. Bu işlemler gerçek para veya üniversitenin ödeme sistemini kullanmaz.</p>
      {typeof status === 'string' && Object.hasOwn(messages, status) && <p role={status === 'tamam' ? 'status' : 'alert'}>{messages[status]}</p>}
      {!student ? <p>Bu hesaba henüz öğrenci kaydı bağlanmadı.</p> : balance.error || transactions.error ? <p role="alert">Kart bilgileri yüklenemedi.</p> : (
        <>
          <div className="wallet-balance"><span>Kullanılabilir demo bakiye</span><strong>{money.format((balance.data?.balance_kurus ?? 0) / 100)}</strong></div>
          <form className="wallet-actions" action={changeCardBalance}>
            <input type="hidden" name="request" value={randomUUID()} />
            <label>Yüklenecek tutar
              <select name="amount" defaultValue="5000">
                {[5000, 10000, 20000].map((value) => <option key={value} value={value}>{money.format(value / 100)}</option>)}
              </select>
            </label>
            <button>Bakiye yükle</button>
          </form>
          <form action={changeCardBalance}>
            <input type="hidden" name="request" value={randomUUID()} />
            <input type="hidden" name="amount" value="-3500" />
            <button>Yemek öde · {money.format(35)}</button>
          </form>
          <h3 className="wallet-heading">Son işlemler</h3>
          {transactions.data.length ? <ul className="wallet-history">{transactions.data.map((entry) => (
            <li key={entry.id}><span>{entry.amount_kurus > 0 ? 'Bakiye yükleme' : 'Yemek ödemesi'}<small>{date.format(new Date(entry.created_at))}</small></span><strong>{money.format(entry.amount_kurus / 100)}</strong></li>
          ))}</ul> : <p>Henüz kart işlemi yok.</p>}
        </>
      )}
    </section>
  )
}
