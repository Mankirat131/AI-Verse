    import { test, expect } from 'vitest'
    import { render, screen } from '@testing-library/react'
    import userEvent from '@testing-library/user-event'
    import { Provider } from 'react-redux'
    import { store } from '../redux/store'
    import { ToolProvider } from '../context/ToolContext'
    import Compare from './Compare'

    test('comparison will saved only once', async () => {
    localStorage.setItem('compareTools', JSON.stringify([
        { id: 'chatgpt', name: 'ChatGPT' },
        { id: 'claude', name: 'Claude' },
    ]))

    render(
        <Provider store={store}>
        <ToolProvider>
            <Compare />
        </ToolProvider>
        </Provider>
    )

    const saveButton = screen.getByRole('button', { name: /save comparison/i })

    await userEvent.click(saveButton)
    expect(screen.getByRole('status')).toHaveTextContent('saved successfully')

    await userEvent.click(saveButton)
    expect(screen.getByRole('status')).toHaveTextContent('already saved')
    expect(screen.getByText('ChatGPT VS Claude')).toBeInTheDocument()
    })
        test('empty or only space option will not be accepted', async () => {
    render(
        <Provider store={store}>
        <ToolProvider>
            <Compare />
        </ToolProvider>
        </Provider>
    )

    const input = screen.getByLabelText('AI Tool Name')
    expect(input).toBeInvalid()

    await userEvent.type(input, '   ')
    await userEvent.click(screen.getByRole('button', { name: /submit suggestion/i }))
    expect(screen.getByRole('alert')).toHaveTextContent('Please enter an AI tool name.')
    })