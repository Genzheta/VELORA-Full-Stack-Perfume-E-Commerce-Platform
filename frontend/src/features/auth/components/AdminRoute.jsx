import { Link, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth.js';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner.jsx';
import { Card } from '../../../components/common/Card.jsx';
import { Alert } from '../../../components/common/Alert.jsx';

export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <LoadingSpinner label="Checking administrator permissions…" />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return (
      <section className="container" style={{ maxWidth: '640px' }}>
        <Card>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h1 style={{ fontSize: '2rem' }}>Administrator Access Required</h1>
            <Alert variant="error" title="Access restricted (403)">
              Your account does not have administrator permissions to view this page.
            </Alert>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/account" className="btn btn--primary">
                Return to Account
              </Link>
              <Link to="/" className="btn btn--secondary">
                Back to Home
              </Link>
            </div>
          </div>
        </Card>
      </section>
    );
  }

  return children;
}
