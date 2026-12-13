    import { test, expect } from 'vitest'
    import { renderHook, act } from '@testing-library/react'
    import { ToolProvider } from './ToolContext'
    import { useTools } from './useTools'

    test('Fourth tool will not be added in compare', () => {
    const { result } = renderHook(() => useTools(), { wrapper: ToolProvider })

    for (const id of ['a', 'b', 'c', 'd']) {
        act(() => result.current.toggleCompare({ id }))
    }

    expect(result.current.compareIds).toEqual(['a', 'b', 'c'])
    })