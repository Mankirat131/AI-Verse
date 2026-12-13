    import { test, expect } from 'vitest'
    import { render, screen } from '@testing-library/react'
    import userEvent from '@testing-library/user-event'
    import { MemoryRouter } from 'react-router-dom'
import Search from './Search'

    test('runway will be shown if video is searched', async () => {
    render(<MemoryRouter><Search /></MemoryRouter>)
    await userEvent.type(screen.getByLabelText('Find an AI tool'), 'video')
    await userEvent.click(screen.getByRole('button', { name: 'Search' }))
    expect(screen.getByText('Runway')).toBeInTheDocument()
    })