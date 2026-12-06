import { configured } from '../../../lib/client'
import { serverClient } from '../../../lib/supabase'
import { loadRecords } from '../../../lib/records'
import { academicResults, letterGrade } from '../../../lib/academic'

const headers = { 'Cache-Control': 'private, no-store' }

function csvCell(value) {
  const cell = String(value ?? '')
  const safe = /^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(cell) ? "'" + cell : cell
  return '"' + safe.replaceAll('"', '""') + '"'
}

export async function GET() {
  if (!configured()) return Response.json({ hata: 'Bağlantı kurulmadı.' }, { status: 503, headers })
  const client = await serverClient(true)
  const { data } = await client.auth.getClaims()
  if (!data?.claims?.sub) return Response.json({ hata: 'Giriş gerekli.' }, { status: 401, headers })

  const { data: records, error } = await loadRecords(client, { includeCredits: true })
  if (error) return Response.json({ hata: 'Not dökümü hazırlanamadı.' }, { status: 500, headers })
  const { courses, gpa } = academicResults(records)
  const rows = [
    ['Örnek not dökümü'],
    ['Ders kodu', 'Ders', 'Kredi', 'Vize', 'Vize harf', 'Final', 'Final harf', 'Ders ortalaması', 'Ders harf', 'Katsayı'],
    ...courses.map(({ code, title, credits, midterm, final, average, points }) =>
      [code, title, credits, midterm, letterGrade(midterm), final, letterGrade(final), average, letterGrade(average), points]),
    ['Demo GANO', gpa?.toFixed(2)],
  ]
  const file = '\uFEFF' + rows.map((row) => row.map(csvCell).join(',')).join('\r\n') + '\r\n'
  return new Response(file, {
    headers: { ...headers, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="ogrenci-not-dokumu.csv"' },
  })
}
