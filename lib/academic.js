const scale = [[90, 4], [85, 3.5], [80, 3], [75, 2.5], [70, 2], [65, 1.5], [60, 1], [50, .5], [0, 0]]

export function academicResults(records) {
  const courses = records.map(({ course, grades }) => {
    const midterm = grades.find(({ exam }) => exam === 'Vize')?.score ?? null
    const final = grades.find(({ exam }) => exam === 'Final')?.score ?? null
    const weighted = midterm === null || final === null ? null : midterm * 4 + final * 6
    const average = weighted === null ? null : weighted / 10
    const points = weighted === null ? null : scale.find(([minimum]) => weighted >= minimum * 10)[1]
    return { ...course, midterm, final, average, points }
  })
  const complete = courses.filter(({ credits, points }) => credits > 0 && points !== null)
  const credits = complete.reduce((total, course) => total + course.credits, 0)
  const weightedPoints = complete.reduce((total, course) => total + course.credits * course.points, 0)
  return { courses, credits, gpa: credits ? weightedPoints / credits : null, completed: complete.length }
}
