export function loadRecords(client, { includeCredits = false } = {}) {
  const courseColumns = includeCredits ? 'code,title,credits' : 'code,title'
  return client.from('portal_enrollments')
    .select(`course:portal_courses(${courseColumns}), grades:portal_grades(exam,score)`)
    .order('course_id')
    .order('exam', { referencedTable: 'portal_grades' })
}
