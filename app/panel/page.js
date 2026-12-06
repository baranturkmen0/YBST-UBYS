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
    client.from('portal_students').select('full_name,student_number').maybeSingle(),
    loadRecords(client),
  ])
  const { durum } = await searchParams
  const courses = records.data ?? []
  const exams = courses.reduce((total, course) => total + course.grades.length, 0)

  return (
    <main className="dashboard" id="genel-bakis">
      <aside className="sidebar">
        <nav aria-label="Öğrenci paneli">
          <a href="#genel-bakis">Genel bakış</a>
          <a href="#dersler">Dersler ve notlar</a>
          <a href="#duyurular">Duyurular</a>
        </nav>
        <form action={logout}><button className="secondary">Çıkış yap</button></form>
      </aside>

      <div className="dashboard-body">
        <section className="hero" aria-labelledby="welcome">
          <p className="eyebrow">Öğrenci paneli</p>
          <h1 id="welcome">{student.data?.full_name ?? 'Hoş geldin'}</h1>
          {student.data && <p>Öğrenci no <strong>{student.data.student_number}</strong></p>}
          {student.data && !records.error && (
            <dl className="stats">
              <div><dt>Kayıtlı ders</dt><dd>{courses.length}</dd></div>
              <div><dt>Sınav notu</dt><dd>{exams}</dd></div>
            </dl>
          )}
        </section>
        {durum === 'cikis' && <p role="alert">Çıkış yapılamadı. Tekrar dene.</p>}

        <div className="dashboard-details">
          <section id="dersler" aria-labelledby="courses-heading">
            <h2 id="courses-heading">Dersler ve notlar</h2>
            {student.error || records.error ? <p role="alert">Ders bilgileri yüklenemedi.</p>
              : !student.data ? <p>Bu hesaba henüz öğrenci kaydı bağlanmadı.</p>
              : !courses.length ? <p>Henüz ders kaydın yok.</p>
              : <div className="courses">{courses.map(({ course, grades }) => (
                <article className="card course" key={course.code}>
                  <span className="course-code">{course.code}</span>
                  <h3>{course.title}</h3>
                  {grades.length ? (
                    <dl className="grades">
                      {['Vize', 'Final'].map((exam) => {
                        const grade = grades.find((item) => item.exam === exam)
                        return (
                          <div className="grade" key={exam}>
                            <dt>{exam}</dt>
                            <dd>{grade ? <>{grade.score}<span> / 100</span></> : 'Bekleniyor'}</dd>
                          </div>
                        )
                      })}
                    </dl>
                  ) : <p>Henüz sınav notu yok.</p>}
                </article>
              ))}</div>}
          </section>

          <section id="duyurular" aria-labelledby="announcements-heading">
            <h2 id="announcements-heading">Duyurular</h2>
            <div className="card announcements">
              <p className="eyebrow">Örnek duyurular</p>
              <ul>
                <li><h3>Akademik çalışma atölyesi</h3><p>Sınav hazırlığı için haftalık çalışma planı ve tekrar yöntemleri ele alınacak.</p></li>
                <li><h3>Kampüste proje buluşması</h3><p>Öğrenci ekipleri dönem boyunca geliştirdikleri projeleri paylaşacak.</p></li>
              </ul>
            </div>
          </section>
        </div>
      </div>
    </main>
  )
}
