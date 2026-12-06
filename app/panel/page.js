import { connection } from "next/server"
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
  return (
    <main>
      <div className="toolbar">
        <div><h1>Derslerim ve notlarım</h1>
          {student.data && <p>{student.data.full_name} · {student.data.student_number}</p>}
        </div>
        <form action={logout}><button>Çıkış yap</button></form>
      </div>
      {durum === 'cikis' && <p role="alert">Çıkış yapılamadı. Tekrar dene.</p>}
      {student.error || records.error ? <p role="alert">Ders bilgileri yüklenemedi.</p>
        : !student.data ? <p>Bu hesaba henüz öğrenci kaydı bağlanmadı.</p>
        : !records.data.length ? <p>Henüz ders kaydın yok.</p>
        : <div className="courses">{records.data.map(({ course, grades }) => (
          <section className="card" key={course.code}>
            <p>{course.code}</p><h2>{course.title}</h2>
            {grades.length ? <dl>{grades.map(({ exam, score }) => (
              <div className="grade" key={exam}><dt>{exam}</dt><dd>{score}/100</dd></div>
            ))}</dl> : <p>Henüz sınav notu yok.</p>}
          </section>
        ))}</div>}
    </main>
  )
}
