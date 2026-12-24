import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ShieldCheck, ShoppingBag, Package, Sparkles } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth.js';
import { Card } from '../../../components/common/Card.jsx';
import { Badge } from '../../../components/common/Badge.jsx';
import { Alert } from '../../../components/common/Alert.jsx';
import { Button } from '../../../components/common/Button.jsx';
import { FormField } from '../../../components/forms/FormField.jsx';
import { formatDateTime } from '../../../utils/formatters.js';
import '../styles/auth.css';

function getInitials(name) {
  if (!name) return 'V';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function AccountPage() {
  const { user, isAdmin, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState(user?.name || '');
  const [nameError, setNameError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    setNameError('');
    setSaveMessage('');
    setSaveError('');

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setNameError('Name must be at least 2 characters.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({ name: trimmedName });
      setSaveMessage('Your profile has been updated.');
    } catch (err) {
      setSaveError(err?.message || 'Unable to update your profile.');
    } finally {
      setSaving(false);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  const isActive = user?.isActive !== false;

  return (
    <section className="container">
      <div className="page-header">
        <div>
          <div className="page-header__eyebrow">Member Account</div>
          <h1 className="page-header__title">Your VELORA Profile</h1>
          <p className="page-header__subtitle">
            Manage your personal details, view your account status, and jump to your orders.
          </p>
        </div>

        <Button variant="secondary" onClick={handleLogout} disabled={loggingOut}>
          <LogOut size={16} aria-hidden="true" />
          <span>{loggingOut ? 'Signing out…' : 'Sign Out'}</span>
        </Button>
      </div>

      <div className="account-grid">
        <Card>
          <div className="account-summary__avatar" aria-hidden="true">
            {getInitials(user?.name)}
          </div>
          <h2 className="account-summary__name">{user?.name || 'Member'}</h2>
          <p className="account-summary__email">{user?.email}</p>

          <div className="account-summary__badges">
            <Badge variant={isAdmin ? 'gold' : 'neutral'}>
              {user?.role === 'admin' ? 'Administrator' : 'Customer'}
            </Badge>
            <Badge variant={isActive ? 'success' : 'danger'}>
              {isActive ? 'Active Account' : 'Deactivated'}
            </Badge>
          </div>

          <div className="account-summary__meta">
            <div className="account-summary__meta-row">
              <span>Account ID</span>
              <span style={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                {user?.id || '—'}
              </span>
            </div>
            <div className="account-summary__meta-row">
              <span>Member Since</span>
              <span>{formatDateTime(user?.createdAt)}</span>
            </div>
          </div>
        </Card>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <h2 style={{ fontSize: '1.55rem', marginBottom: '0.35rem' }}>Profile Details</h2>
            <p
              style={{
                color: 'var(--color-ink-secondary)',
                fontSize: '0.9rem',
                marginBottom: '1.25rem',
              }}
            >
              Update your display name. Role and account status are managed by administrators.
            </p>

            <form className="auth-form" onSubmit={handleProfileSubmit} noValidate>
              {saveMessage && <Alert variant="success">{saveMessage}</Alert>}
              {saveError && <Alert variant="error">{saveError}</Alert>}

              <FormField
                id="account-name"
                label="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                error={nameError}
                required
              />

              <FormField
                id="account-email"
                label="Email Address"
                value={user?.email || ''}
                disabled
                hint="Your login email address cannot be modified here."
              />

              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button type="submit" disabled={saving}>
                  {saving ? 'Saving…' : 'Save Profile'}
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <h2 style={{ fontSize: '1.45rem', marginBottom: '0.25rem' }}>Quick Access</h2>
            <p style={{ color: 'var(--color-ink-secondary)', fontSize: '0.9rem' }}>
              Navigate directly to your active shopping and account areas.
            </p>

            <div className="account-quick-links">
              <Link to="/orders" className="quick-link-card">
                <Package size={18} aria-hidden="true" color="var(--color-accent)" />
                <span className="quick-link-card__title">Order History</span>
                <span className="quick-link-card__desc">Track deliveries &amp; past purchases</span>
              </Link>

              <Link to="/cart" className="quick-link-card">
                <ShoppingBag size={18} aria-hidden="true" color="var(--color-accent)" />
                <span className="quick-link-card__title">Shopping Cart</span>
                <span className="quick-link-card__desc">Review selected fragrances</span>
              </Link>

              <Link to="/shop" className="quick-link-card">
                <Sparkles size={18} aria-hidden="true" color="var(--color-accent)" />
                <span className="quick-link-card__title">Explore Catalogue</span>
                <span className="quick-link-card__desc">Browse signature perfumes</span>
              </Link>

              {isAdmin && (
                <Link to="/admin" className="quick-link-card">
                  <ShieldCheck size={18} aria-hidden="true" color="var(--color-accent)" />
                  <span className="quick-link-card__title">Admin Dashboard</span>
                  <span className="quick-link-card__desc">Manage users, products &amp; orders</span>
                </Link>
              )}
            </div>
          </Card>
        </div>
      </div>
    </section>
  );
}
