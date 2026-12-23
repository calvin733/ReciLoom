import { Link } from 'react-router'
import { Layout } from '../components/Layout.tsx'
import './NotFoundPage.css'

export function NotFoundPage() {
  return (
    <Layout>
      <div className="not-found">
        <p className="small muted">404</p>
        <h1 className="title">Page not found</h1>
        <p className="muted">The page or recipe you're looking for doesn't exist.</p>
        <Link to="/" className="button button-primary">
          Back to Explore
        </Link>
      </div>
    </Layout>
  )
}
