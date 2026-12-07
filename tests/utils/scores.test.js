// tests/utils/scores.test.js
import { it, expect } from 'vitest'
import { freshDB } from '../../src/data/seed.js'
import { ledgerOf, scoreOf, resolveRoster, statsSummary } from '../../src/utils/scores.js'
import { SPEC } from '../../src/data/seed.js'
it('HW-03 ledger = 6 normal + 3 late + 3 missing = 45 points', () => {
  const db = freshDB()
  const L = ledgerOf('HW-03', db)
  expect(L.total).toBe(12); expect(L.onTime).toBe(6)
  expect(L.late).toBe(3); expect(L.missing).toBe(3)
  expect(L.rows.reduce((s,r)=>s+r.score,0)).toBe(45)
  expect(scoreOf('late', db.homeworks[2])).toBe(5)
})
it('homework-only roster overrides course roster and can be cleared', () => {
  const db = freshDB()
  expect(resolveRoster(db.homeworks[2], db).length).toBe(12)
  db.homeworkRosters['HW-03'] = ['S01','S02']
  expect(resolveRoster(db.homeworks[2], db).length).toBe(2)
  delete db.homeworkRosters['HW-03']
  expect(resolveRoster(db.homeworks[2], db).length).toBe(12)
})
it('statsSummary HW-03 deep-equals the baseline (人·次口径)', () => {
  expect(statsSummary(['HW-03'], freshDB())).toEqual(SPEC.stats)
})
