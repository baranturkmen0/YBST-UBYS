import courses from '../../lib/curriculum.json'

export default function Curriculum() {
  return (
    <section id="mufredat" className="card service-section">
      <h2>Bilgisayar Mühendisliği ders planı</h2>
      <p>Türkçe lisans programı · 2025–2026 · {courses.length} ders</p>
      <a className="campus-link" href="https://mdbf.bandirma.edu.tr/s/36423">Resmî ders planları ↗</a>
      {Array.from({ length: 8 }, (_, index) => index + 1).map((term) => (
        <details className="curriculum-term" key={term} open={term === 1}>
          <summary>{term}. yarıyıl</summary>
          <div className="table-scroll" tabIndex={0} role="region" aria-label={term + '. yarıyıl ders listesi'}>
            <table className="results-table schedule-table">
              <thead><tr><th scope="col">Ders</th><th scope="col">Tür</th><th scope="col">AKTS</th></tr></thead>
              <tbody>{courses.filter((course) => course.term === term).map(({ code, title, elective, ects }) => (
                <tr key={code}><th scope="row"><span>{code}</span>{title}</th><td>{elective ? 'Seçmeli' : 'Zorunlu'}</td><td>{ects}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </details>
      ))}
    </section>
  )
}
