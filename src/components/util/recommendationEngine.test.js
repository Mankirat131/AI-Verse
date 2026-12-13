    import { test, expect } from 'vitest'
    import { getRecommendations } from './recommendationEngine'
    import tools from '../../data/tools'

    test('If there is no activity popular tools will show up', () => {
    const result = getRecommendations({ activity: { events: [], toolClicks: {} }, tools })

    expect(result.isFallback).toBe(true)
    expect(result.recommendations).toHaveLength(3)
    expect(result.recommendations[0].reason).toBe('Popular on AI-Verse')
    })