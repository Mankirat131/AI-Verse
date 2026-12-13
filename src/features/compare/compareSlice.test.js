    import { test, expect } from 'vitest'
    import reducer, { saveComparison } from './compareSlice'

    test('Comparison of same tools will not be added again', () => {
    let state = { savedComparisons: [] }
    state = reducer(state, saveComparison({ id: 1, toolIds: ['a', 'b', 'c'] }))
    state = reducer(state, saveComparison({ id: 2, toolIds: ['c', 'b', 'a'] }))
    state = reducer(state, saveComparison({ id: 3, toolIds: ['a', 'b', 'd'] }))
    expect(state.savedComparisons).toHaveLength(2)
    })