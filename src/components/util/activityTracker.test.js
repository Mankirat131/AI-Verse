import { expect, test } from 'vitest'
import { clearRecentLog, getActivityData, logModelOpen, logSearch } from './activityTracker'

test('records search count and message when logging a search', () => {
  logSearch('write code')
  const data = getActivityData()

  expect(data.searchCount).toBe(1)
  expect(data.recentLog[0].message).toBe('Searched "write code"')
})

test('saves a model event with the same name and author', () => {
  logModelOpen({ id: 'openai/whisper', name: 'whisper', author: 'openai', task: 'automatic-speech-recognition' })
  const [event] = getActivityData().events

  expect(event).toMatchObject({ type: 'model', name: 'whisper', author: 'openai' })
})

test('clears recentLog while keeping recorded events', () => {
  logSearch('write code')
  clearRecentLog()
  const data = getActivityData()

  expect(data.recentLog).toEqual([])
  expect(data.events).toHaveLength(1)
})
