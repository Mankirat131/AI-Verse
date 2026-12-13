import { expect, test } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ToolProvider } from '../context/ToolContext'
import Recommendations from './Recommendations'

// Seed aiverse_activity in localStorage and mount Recommendations with required providers
function renderWithActivity(events) {
  const datedEvents = events.map((event) => ({ ...event, date: new Date().toISOString() }))
  localStorage.setItem(
    'aiverse_activity',
    JSON.stringify({ toolClicks: {}, categoryVisits: {}, searchCount: 0, recentLog: [], events: datedEvents })
  )
  return render(
    <MemoryRouter>
      <ToolProvider>
        <Recommendations />
      </ToolProvider>
    </MemoryRouter>
  )
}

test('shows opened model under explored models with a Hugging Face link', () => {
  renderWithActivity([
    { type: 'model', id: 'openai/whisper', name: 'whisper', author: 'openai', task: 'automatic-speech-recognition' },
  ])

  const section = screen.getByRole('heading', { name: "Models you've explored" }).closest('section')
  expect(section).toHaveTextContent(/whisper/i)
  expect(within(section).getByRole('link', { name: /open/i })).toHaveAttribute('href', 'https://huggingface.co/openai/whisper')
})

test('shows empty models message when only a search event exists', () => {
  renderWithActivity([{ type: 'search', query: 'write code' }])

  const section = screen.getByRole('heading', { name: "Models you've explored" }).closest('section')
  expect(section).toHaveTextContent(/no models opened yet/i)
})
