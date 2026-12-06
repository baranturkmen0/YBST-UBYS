const scale = [[90, 4, "AA"], [85, 3.5, "BA"], [80, 3, "BB"], [75, 2.5, "CB"], [70, 2, "CC"], [65, 1.5, "DC"], [60, 1, "DD"], [50, .5, "FD"], [0, 0, "FF"]]

export function letterGrade(score) {
  return score === null ? null : scale.find(([minimum]) => score >= minimum)?.[2] ?? null
}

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
