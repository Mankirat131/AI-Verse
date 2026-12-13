    import { Link } from 'react-router-dom'

    function NotFound() {
    return (
        <main style={{ padding: '120px 20px', textAlign: 'center' }}>
        <h1>404 - Page not found</h1>
        <Link to="/">Go to Home</Link>
        </main>
    )
    }

    export default NotFound