import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import Navbar from './Navbar'

test('marks Models link active and leaves Discover inactive on /models', () => {
  // Wrap Navbar in MemoryRouter at /models to evaluate NavLink active state
  render(<MemoryRouter initialEntries={['/models']}><Navbar /></MemoryRouter>)

  expect(screen.getByRole('link', { name: 'Models' })).toHaveClass('active')
  expect(screen.getByRole('link', { name: 'Discover' })).not.toHaveClass('active')
})
