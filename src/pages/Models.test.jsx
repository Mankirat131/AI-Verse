import { afterEach, expect, test, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Models from './Models'
import { getActivityData } from '../components/util/activityTracker'

afterEach(() => {
  vi.unstubAllGlobals()
})

test('shows loading message first and then renders the model card', async () => {
  // Mock fetch to resolve with one Hugging Face model
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [{ id: 'openai/whisper', pipeline_tag: 'automatic-speech-recognition', downloads: 500 }],
  }))

  render(<Models />)
  expect(screen.getByText('Loading models…')).toBeInTheDocument()
  expect(await screen.findByRole('heading', { name: 'whisper' })).toBeInTheDocument()
})

test('shows an alert on HTTP 500 and loads models after clicking Try again', async () => {
  // Fail the first fetch with HTTP 500, then succeed on retry
  vi.stubGlobal('fetch', vi.fn()
    .mockResolvedValueOnce({ ok: false, status: 500 })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => [{ id: 'openai/whisper', pipeline_tag: 'automatic-speech-recognition', downloads: 500 }],
    }))

  render(<Models />)
  expect(await screen.findByRole('alert')).toHaveTextContent(/having trouble/i)
  await userEvent.click(screen.getByRole('button', { name: /try again/i }))
  expect(await screen.findByRole('heading', { name: 'whisper' })).toBeInTheDocument()
})

test('saves a model event when clicking the View model link', async () => {
  // Mock fetch with one model so the card and View model link render
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: true,
    json: async () => [{ id: 'openai/whisper', pipeline_tag: 'automatic-speech-recognition', downloads: 500 }],
  }))

  render(<Models />)
  const link = await screen.findByRole('link', { name: /view model/i })
  // Prevent jsdom navigation when clicking the external Hugging Face link
  link.addEventListener('click', (e) => e.preventDefault())
  await userEvent.click(link)

  expect(getActivityData().events[0]).toMatchObject({ type: 'model', id: 'openai/whisper' })
})
