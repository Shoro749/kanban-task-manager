import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <div className="board-content not-found-content">
      <span className="eyebrow">404 · Page not found</span>
      <h1>
        This page wandered off<span className="title-period">.</span>
      </h1>
      <p>The address may be outdated, or the board may no longer exist.</p>
      <Link className="button-primary not-found-link" to="/">
        Back to overview <span aria-hidden="true">↗</span>
      </Link>
    </div>
  )
}

export default NotFoundPage
