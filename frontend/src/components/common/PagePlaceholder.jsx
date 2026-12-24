import { Link } from 'react-router-dom';
import { Card } from './Card.jsx';
import { Badge } from './Badge.jsx';

/**
 * Clean placeholder for routes owned by M02–M06 until those feature branches merge.
 */
export function PagePlaceholder({ title, owner, branch, description, primaryAction }) {
  return (
    <section className="container" style={{ maxWidth: '760px' }}>
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Badge variant="gold">{owner}</Badge>
            {branch && <Badge variant="neutral">{branch}</Badge>}
          </div>
          <h1 style={{ fontSize: '2.1rem' }}>{title}</h1>
          <p style={{ color: 'var(--color-ink-secondary)' }}>{description}</p>
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            {primaryAction || (
              <Link to="/account" className="btn btn--secondary">
                Go to Account
              </Link>
            )}
            <Link to="/login" className="btn btn--ghost">
              Sign In
            </Link>
          </div>
        </div>
      </Card>
    </section>
  );
}
