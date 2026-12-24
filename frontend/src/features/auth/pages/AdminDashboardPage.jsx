import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  Sparkles,
  Package,
  CreditCard,
  MessageSquareQuote,
  ArrowRight,
} from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth.js';
import { authService } from '../services/authService.js';
import { Card } from '../../../components/common/Card.jsx';
import { Badge } from '../../../components/common/Badge.jsx';
import { Alert } from '../../../components/common/Alert.jsx';
import '../styles/auth.css';

const ADMIN_MODULES = [
  {
    key: 'users',
    title: 'Users & Permissions',
    owner: 'M01',
    to: '/admin/users',
    icon: Users,
    status: 'Ready',
    description:
      'View registered customer and admin accounts, update roles, and safely deactivate accounts.',
  },
  {
    key: 'products',
    title: 'Product Catalogue',
    owner: 'M02',
    to: '/admin/products',
    icon: Sparkles,
    status: 'Module Route',
    description:
      'Create, update, archive perfumes, and monitor stock and reserved inventory.',
  },
  {
    key: 'orders',
    title: 'Orders & Delivery',
    owner: 'M04',
    to: '/admin/orders',
    icon: Package,
    status: 'Module Route',
    description:
      'Review customer orders, track stock reservations, and progress fulfilment statuses.',
  },
  {
    key: 'payments',
    title: 'Payment Records',
    owner: 'M05',
    to: '/admin/payments',
    icon: CreditCard,
    status: 'Module Route',
    description:
      'Inspect PayHere Sandbox payment attempts, verification status, and permitted refunds.',
  },
  {
    key: 'reviews',
    title: 'Review Moderation',
    owner: 'M06',
    to: '/admin/reviews',
    icon: MessageSquareQuote,
    status: 'Module Route',
    description:
      'Approve or reject verified-buyer reviews before they appear publicly on product pages.',
  },
];

export function AdminDashboardPage() {
  const { user } = useAuth();
  const [userTotal, setUserTotal] = useState(null);
  const [statsNotice, setStatsNotice] = useState('');

  useEffect(() => {
    let active = true;
    async function loadSummary() {
      try {
        const result = await authService.listUsers({ page: 1, limit: 1 });
        if (active) {
          setUserTotal(result.total);
        }
      } catch (err) {
        if (active) {
          setStatsNotice(err?.message || 'Live backend statistics are unavailable right now.');
        }
      }
    }
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="container">
      <div className="page-header">
        <div>
          <div className="page-header__eyebrow">Administration Shell</div>
          <h1 className="page-header__title">VELORA Admin Dashboard</h1>
          <p className="page-header__subtitle">
            Signed in as <strong>{user?.name}</strong> ({user?.email}). Select an operational
            workspace below.
          </p>
        </div>

        <Link to="/admin/users" className="btn btn--primary">
          <Users size={16} aria-hidden="true" />
          <span>Manage Users</span>
        </Link>
      </div>

      {statsNotice && (
        <div style={{ marginBottom: '1.25rem' }}>
          <Alert variant="info" title="Backend connection notice">
            {statsNotice}
          </Alert>
        </div>
      )}

      <div className="admin-stats-grid">
        <Card>
          <div className="stat-card__label">Registered Accounts</div>
          <div className="stat-card__value">{userTotal !== null ? userTotal : '—'}</div>
          <div className="stat-card__hint">Customers &amp; administrators in Users</div>
        </Card>

        <Card>
          <div className="stat-card__label">Active Modules</div>
          <div className="stat-card__value">5</div>
          <div className="stat-card__hint">Users, Products, Orders, Payments, Reviews</div>
        </Card>

        <Card>
          <div className="stat-card__label">Session Access</div>
          <div className="stat-card__value" style={{ fontSize: '1.55rem', paddingTop: '0.35rem' }}>
            Administrator
          </div>
          <div className="stat-card__hint">Verified server-side role guard</div>
        </Card>
      </div>

      <h2 style={{ fontSize: '1.65rem', marginBottom: '1rem' }}>Management Workspaces</h2>
      <div className="admin-modules-grid">
        {ADMIN_MODULES.map((mod) => {
          const Icon = mod.icon;
          return (
            <article key={mod.key} className="admin-module-card">
              <div>
                <div className="admin-module-card__top">
                  <span className="admin-module-card__icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <Badge variant={mod.key === 'users' ? 'success' : 'neutral'}>
                      {mod.owner}
                    </Badge>
                    <Badge variant={mod.key === 'users' ? 'gold' : 'neutral'}>
                      {mod.status}
                    </Badge>
                  </div>
                </div>

                <h3 className="admin-module-card__title">{mod.title}</h3>
                <p className="admin-module-card__desc">{mod.description}</p>
              </div>

              <div>
                <Link to={mod.to} className="btn btn--secondary btn--sm">
                  <span>Open {mod.title}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
