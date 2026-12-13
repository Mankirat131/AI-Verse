    import { Component } from 'react'

    class ErrorBoundary extends Component {
    state = { hasError: false }

    static getDerivedStateFromError() {
        return { hasError: true }
    }

    render() {
        if (this.state.hasError) {
        return (
            <main style={{ padding: '120px 20px', textAlign: 'center' }}>
            <h1>Something went wrong</h1>
            <a href="/">Go to Home</a>
            </main>
        )
        }
        return this.props.children
    }
    }

    export default ErrorBoundary