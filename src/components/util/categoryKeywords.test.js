    import { test, expect } from 'vitest'
    import { matchCategories } from './categoryKeywords'

    test('We get right category from task', () => {
    expect(matchCategories('write or debug code')).toEqual(['Coding', 'Writing'])
    expect(matchCategories('hdsyugf')).toEqual([])
    })