import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth.js';
import { Card } from '../../../components/common/Card.jsx';
import { Alert } from '../../../components/common/Alert.jsx';
import { Button } from '../../../components/common/Button.jsx';
import { FormField } from '../../../components/forms/FormField.jsx';
import '../styles/auth.css';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const prefilledEmail = location.state?.registeredEmail || '';
  const justRegistered = Boolean(location.state?.registered);

  const [email, setEmail] = useState(prefilledEmail);
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname || '/account';

  if (isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }

  function validate() {
    const errors = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'Enter a valid email address.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    }

    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      const signedInUser = await login({
        email: email.trim().toLowerCase(),
        password,
      });
      const destination =
        location.state?.from?.pathname ||
        (signedInUser?.role === 'admin' ? '/admin' : '/account');
      navigate(destination, { replace: true });
    } catch (err) {
      if (Array.isArray(err?.details) && err.details.length > 0) {
        const mapped = {};
        err.details.forEach((item) => {
          if (item.field) mapped[item.field] = item.message;
        });
        setFieldErrors(mapped);
      }
      setFormError(err?.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="auth-page">
      <Card className="auth-card">
        <div className="auth-card__header">
          <div className="auth-card__eyebrow">VELORA Member Access</div>
          <h1 className="auth-card__title">Welcome Back</h1>
          <p className="auth-card__subtitle">
            Sign in to view your orders, saved fragrances, and account profile.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {justRegistered && (
            <Alert variant="success" title="Account created">
              Your VELORA account is ready. Please sign in to continue.
            </Alert>
          )}

          {formError && (
            <Alert variant="error" title="Sign-in failed">
              {formError}
            </Alert>
          )}

          <FormField
            id="login-email"
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={fieldErrors.email}
            autoComplete="email"
            placeholder="you@example.com"
            required
          />

          <FormField
            id="login-password"
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fieldErrors.password}
            autoComplete="current-password"
            placeholder="Enter your password"
            required
          />

          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Signing In…' : 'Sign In'}
          </Button>
        </form>

        <div className="auth-card__footer">
          New to VELORA?{' '}
          <Link to="/register" className="auth-card__link">
            Create an account
          </Link>
        </div>
      </Card>
    </section>
  );
}
