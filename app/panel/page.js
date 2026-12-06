import { Suspense } from 'react'
import Academic from './academic'
import Weather from './weather'
import Curriculum from './curriculum'
import StudentCard from './student-card'
import Schedule from './schedule'
import { services } from './services'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { configured } from '../../lib/client'
import { serverClient } from '../../lib/supabase'
import { loadRecords } from '../../lib/records'
import { logout } from '../giris/actions'

export default async function Panel({ searchParams }) {
  await connection()
  if (!configured()) redirect('/giris')
  const client = await serverClient()
  const { data } = await client.auth.getClaims()
  if (!data?.claims?.sub) redirect('/giris')

  const [student, records] = await Promise.all([
    client.from('portal_students').select('full_name,student_number,faculty,department,class_year,academic_term').maybeSingle(),
    loadRecords(client, { includeCredits: true }),
  ])
  const { durum, gorunum, kart } = await searchParams
  const courses = records.data ?? []
  const profile = student.data
  const initials = profile?.full_name.split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toLocaleUpperCase('tr-TR')

  return (
    <main className="dashboard" id="genel-bakis">
      <aside className="sidebar">
        <nav aria-label="Öğrenci paneli">
          <a href="#genel-bakis">Genel bakış</a>
          <a href="#akademik">Akademik durum</a>
          <a href="/panel?gorunum=mufredat#mufredat">Bölüm müfredatı</a>
          <a href="/panel?gorunum=kart#ogrenci-karti">Öğrenci kartı</a>
          <a href="#program">Ders programı</a>
          <a href="#ogrenci-hizmetleri">Öğrenci hizmetleri</a>
          <a href="#yemek-menusu">Yemek menüsü</a>
          <a href="#hava-durumu">Hava durumu</a>
          <a href="#duyurular">Duyurular</a>
        </nav>
        <form action={logout}><button className="secondary">Çıkış yap</button></form>
      </aside>

      <div className="dashboard-body">
        <section className="hero" aria-labelledby="welcome">
          <div className="profile-heading">
            {profile && <div className="profile-photo" aria-label="Profil fotoğrafı eklenmemiş"><span aria-hidden="true">{initials}</span><small>Profil fotoğrafı</small></div>}
            <div>
              <p className="eyebrow">Öğrenci paneli</p>
              <h1 id="welcome">{profile?.full_name ?? 'Hoş geldin'}</h1>
              {profile && <p>Öğrenci no <strong>{profile.student_number}</strong></p>}
              {profile && (
                <dl className="profile-facts">
                  <div><dt>Fakülte</dt><dd>{profile.faculty ?? 'Belirtilmemiş'}</dd></div>
                  <div><dt>Bölüm</dt><dd>{profile.department ?? 'Belirtilmemiş'}</dd></div>
                  <div><dt>Sınıf</dt><dd>{profile.class_year ? profile.class_year + '. sınıf' : 'Belirtilmemiş'}</dd></div>
                  <div><dt>Dönem</dt><dd>{profile.academic_term ?? 'Belirtilmemiş'}</dd></div>
                </dl>
              )}
            </div>
          </div>
        </section>
        {durum === 'cikis' && <p role="alert">Çıkış yapılamadı. Tekrar dene.</p>}

        <nav className="quick-actions" aria-label="Hızlı işlemler">
          <a href="#akademik">Notlarım</a>
          <a href="#program">Haftalık program</a>
          <a href="/panel?gorunum=mufredat#mufredat">Bölüm müfredatı</a>
          <a href="/panel?gorunum=kart#ogrenci-karti">Öğrenci kartı</a>
          {profile && !records.error && <a href="/api/transkript">Örnek not dökümünü indir</a>}
          <a href="#ogrenci-hizmetleri">Belge ve hizmetler</a>
        </nav>

        <div className="dashboard-details">
          <div className="academic-stack">
            <Academic records={courses} view={gorunum} error={student.error || records.error} hasStudent={Boolean(profile)} />
            {gorunum === 'mufredat' && <Curriculum client={client} />}
            {gorunum === 'kart' && <StudentCard client={client} student={profile} status={kart} />}
            <Schedule records={courses} error={records.error} />
            <section id="ogrenci-hizmetleri" className="card service-section">
              <h2>Öğrenci hizmetleri</h2>
              <div className="service-links">
                {services.map(({ title, href }) => <a key={href} href={href}>{title} <span aria-hidden="true">↗</span></a>)}
              </div>
            </section>
          </div>

          <div className="campus">
            <Suspense fallback={<section className="card campus-card" id="hava-durumu"><h2>Bandırma, Balıkesir</h2><p>Hava durumu yükleniyor…</p></section>}>
              <Weather />
            </Suspense>
            <section id="yemek-menusu" className="card campus-card" aria-labelledby="menu-title">
              <h2 id="menu-title">Yemek menüsü</h2>
              <p>Üniversite yemekhanelerinin aylık menüsü ve yemek ücretleri.</p>
              <a className="campus-link" href="/panel?gorunum=kart#ogrenci-karti">Kartla demo yemek ödemesi</a><br />
              <a className="campus-link" href="https://sksdb.bandirma.edu.tr/tr/sksdb/Sayfa/Goster/Yemek-Menusu-2725">Resmî menüyü aç ↗</a>
            </section>
            <section id="duyurular" aria-labelledby="announcements-heading">
              <h2 id="announcements-heading">Duyurular</h2>
              <div className="card announcements">
                <a className="campus-link" href="https://oidb.bandirma.edu.tr/tr/oidb">Öğrenci İşleri duyuruları ↗</a>
                <p className="eyebrow">Örnek duyurular</p>
                <ul>
                  <li><h3>Akademik çalışma atölyesi</h3><p>Sınav hazırlığı için haftalık çalışma planı ve tekrar yöntemleri ele alınacak.</p></li>
                  <li><h3>Kampüste proje buluşması</h3><p>Öğrenci ekipleri dönem boyunca geliştirdikleri projeleri paylaşacak.</p></li>
                </ul>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  )
}
