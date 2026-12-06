const slots = [
  { code: 'BİL101', day: 'Pazartesi', time: '09.00–10.50', room: 'B-101' },
  { code: 'MAT101', day: 'Pazartesi', time: '13.30–15.20', room: 'B-204' },
  { code: 'İNG101', day: 'Salı', time: '10.00–11.50', room: 'A-102' },
  { code: 'BİL102', day: 'Çarşamba', time: '13.30–15.20', room: 'Bilgisayar Lab. 1' },
  { code: 'TÜR101', day: 'Perşembe', time: '09.00–10.50', room: 'A-103' },
  { code: 'İST101', day: 'Cuma', time: '10.00–11.50', room: 'B-202' },
]

export default function Schedule({ records, error }) {
  const courses = new Map(records.map(({ course }) => [course.code, course.title]))
  const schedule = slots.filter(({ code }) => courses.has(code))
  return (
    <section id="program" className="card service-section">
      <h2>Haftalık ders programı</h2>
      {error ? <p role="alert">Program yüklenemedi.</p>
        : !schedule.length ? <p>Programda gösterilecek ders yok.</p>
        : <>
          <p>Örnek program · Türkiye saati</p>
          <div className="table-scroll" tabIndex={0} role="region" aria-label="Haftalık ders tablosu">
            <table className="results-table schedule-table">
              <thead><tr><th scope="col">Gün</th><th scope="col">Saat</th><th scope="col">Ders</th><th scope="col">Derslik</th></tr></thead>
              <tbody>{schedule.map(({ code, day, time, room }) => (
                <tr key={code}><td>{day}</td><td>{time}</td><th scope="row">{courses.get(code)}</th><td>{room}</td></tr>
              ))}</tbody>
            </table>
          </div>
        </>}
    </section>
  )
}
