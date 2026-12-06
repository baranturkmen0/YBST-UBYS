export default async function Curriculum({ client }) {
  const { data: courses, error } = await client.from('portal_curriculum_courses')
    .select('term,code,title,elective,ects')
    .order('elective')
    .order('code')
  return (
    <section id="mufredat" className="card service-section">
      <h2>Bilgisayar Mühendisliği ders planı</h2>
      <p>Türkçe lisans programı · 2025–2026{courses ? ` · ${courses.length} ders` : ''}</p>
      <a className="campus-link" href="https://mdbf.bandirma.edu.tr/s/36423">Resmî ders planları ↗</a>
      {error ? <p role="alert">Müfredat şu anda yüklenemedi.</p>
        : !courses.length ? <p>Müfredat kaydı bulunamadı.</p>
        : Array.from({ length: 8 }, (_, index) => index + 1).map((term) => {
          const termCourses = courses.filter((course) => course.term === term)
          return (
            <details className="curriculum-term" key={term} open={term === 1}>
              <summary>{term}. yarıyıl · {termCourses.length} ders</summary>
              <div className="table-scroll" tabIndex={0} role="region" aria-label={term + '. yarıyıl ders listesi'}>
                <table className="results-table schedule-table">
                  <thead><tr><th scope="col">Ders</th><th scope="col">Tür</th><th scope="col">AKTS</th></tr></thead>
                  <tbody>{termCourses.map(({ code, title, elective, ects }) => (
                    <tr key={code}><th scope="row"><span>{code}</span>{title}</th><td>{elective ? 'Seçmeli' : 'Zorunlu'}</td><td>{ects}</td></tr>
                  ))}</tbody>
                </table>
              </div>
            </details>
          )
        })}
    </section>
  )
}
