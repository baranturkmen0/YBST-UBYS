import Link from 'next/link'
import { academicResults, letterGrade } from '../../lib/academic'

const views = {
  vize: { title: 'Vize notları', key: 'midterm', symbol: 'V' },
  final: { title: 'Final notları', key: 'final', symbol: 'F' },
  ortalama: { title: 'Ders ortalamaları', key: 'average', symbol: 'Ø' },
  gano: { title: 'GANO', key: 'points', symbol: '4' },
}

const score = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 1 })
const points = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export default function Academic({ records, view, error, hasStudent }) {
  const active = typeof view === 'string' && Object.hasOwn(views, view) ? view : null
  const { title, key } = views[active] ?? {}
  const { courses, credits, completed, gpa } = academicResults(active ? records : [])
  const showLetter = active === 'vize' || active === 'final' || active === 'ortalama'
  return (
    <section id="akademik" className="academic" aria-labelledby="academic-title">
      <h2 id="academic-title">Akademik durum</h2>
      <nav className="academic-tiles" aria-label="Not görünümleri">
        {Object.entries(views).map(([id, item]) => (
          <Link key={id} href={`/panel?gorunum=${id}#not-sonuclari`} aria-current={active === id ? 'page' : undefined}>
            <span aria-hidden="true">{item.symbol}</span>{item.title}
          </Link>
        ))}
      </nav>
      {active && <div className="card academic-results" id="not-sonuclari">
        <h3>{title}</h3>
        {error ? <p role="alert">Ders ve not bilgileri yüklenemedi.</p>
          : !hasStudent ? <p>Bu hesaba henüz öğrenci kaydı bağlanmadı.</p>
          : !courses.length ? <p>Henüz ders kaydın yok.</p>
          : (
            <>
              {active === 'gano' && (
                <div className="gpa-summary">
                  <strong>{gpa === null ? 'Bekleniyor' : points.format(gpa) + ' / 4,00'}</strong>
                  <p>{completed} tamamlanan ders · {credits} kredi</p>
                </div>
              )}
              <table className="results-table">
                <thead><tr><th scope="col">Ders</th><th scope="col">{active === 'gano' ? 'Kredi' : 'Not'}</th>{active === 'gano' && <th scope="col">Katsayı</th>}{showLetter && <th scope="col">Harf</th>}</tr></thead>
                <tbody>{courses.map((course) => (
                  <tr key={course.code}>
                    <th scope="row"><span>{course.code}</span>{course.title}</th>
                    {active === 'gano' && <td>{course.credits ?? '—'}</td>}
                    <td>{course[key] === null ? 'Bekleniyor' : active === 'gano' ? points.format(course[key]) : score.format(course[key]) + ' / 100'}</td>
                    {showLetter && <td>{letterGrade(course[key]) ?? '—'}</td>}
                  </tr>
                ))}</tbody>
              </table>
              {showLetter && <p className="calculation-note">Harf notları demo ölçeğine göre gösterilir.</p>}
              {active === 'ortalama' && <p className="calculation-note">Demo hesabı · %40 vize ve %60 final.</p>}
              {active === 'gano' && <p className="calculation-note">Demo GANO, iki sınavı da girilmiş ve kredisi tanımlı derslerin 4’lük katsayılarının kredi ağırlıklı ortalamasıdır. Katsayılar örnek not ölçeğine dayanır.</p>}
            </>
          )}
      </div>}
    </section>
  )
}
