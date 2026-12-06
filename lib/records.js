export function loadRecords(client) {
  return client.from('portal_enrollments')
    .select('course:portal_courses(code,title), grades:portal_grades(exam,score)')
    .order('course_id')
    .order('exam', { referencedTable: 'portal_grades' })
}
