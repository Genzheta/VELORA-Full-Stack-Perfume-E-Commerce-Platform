import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, ShoppingBag, User, ShieldCheck, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { Button } from '../common/Button.jsx';

export function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navigate = useNavigate();

  const closeMobile = () => setMobileOpen(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logout();
      closeMobile();
      navigate('/login');
    } finally {
      setLoggingOut(false);
    }
  }

  const navLinkClass = ({ isActive }) =>
    `navbar__link ${isActive ? 'navbar__link--active' : ''}`.trim();

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand" onClick={closeMobile}>
          <span>VELORA</span>
          <span className="navbar__brand-tag">Parfum</span>
        </Link>

        <nav className="navbar__nav" aria-label="Main navigation">
          <NavLink to="/" end className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass}>
            Shop
          </NavLink>
          <NavLink to="/compare" className={navLinkClass}>
            Compare
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className={navLinkClass}>
              Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass}>
              <ShieldCheck size={15} aria-hidden="true" />
              Admin
            </NavLink>
          )}
        </nav>

        <div className="navbar__actions navbar__actions--desktop">
          <NavLink to="/cart" className={navLinkClass} aria-label="Shopping Cart">
            <ShoppingBag size={17} aria-hidden="true" />
            <span>Cart</span>
          </NavLink>

          {isAuthenticated ? (
            <>
              <Link to="/account" className="navbar__user-pill">
                <User size={15} aria-hidden="true" />
                <span>{user?.name || 'Account'}</span>
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
                aria-label="Log out"
              >
                <LogOut size={15} aria-hidden="true" />
                <span>{loggingOut ? 'Signing out…' : 'Logout'}</span>
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn--ghost btn--sm">
                Sign In
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm">
                Create Account
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="navbar__mobile-toggle"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          className="navbar__mobile-drawer"
          aria-label="Mobile navigation"
        >
          <NavLink to="/" end className={navLinkClass} onClick={closeMobile}>
            Home
          </NavLink>
          <NavLink to="/shop" className={navLinkClass} onClick={closeMobile}>
            Shop
          </NavLink>
          <NavLink to="/compare" className={navLinkClass} onClick={closeMobile}>
            Compare
          </NavLink>
          <NavLink to="/cart" className={navLinkClass} onClick={closeMobile}>
            Cart
          </NavLink>
          {isAuthenticated && (
            <NavLink to="/orders" className={navLinkClass} onClick={closeMobile}>
              Orders
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" className={navLinkClass} onClick={closeMobile}>
              Admin Dashboard
            </NavLink>
          )}

          <div className="navbar__mobile-divider" />

          {isAuthenticated ? (
            <>
              <NavLink to="/account" className={navLinkClass} onClick={closeMobile}>
                Account ({user?.name})
              </NavLink>
              <Button variant="secondary" size="sm" onClick={handleLogout} disabled={loggingOut}>
                {loggingOut ? 'Signing out…' : 'Logout'}
              </Button>
            </>
          ) : (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn--secondary btn--sm" onClick={closeMobile}>
                Sign In
              </Link>
              <Link to="/register" className="btn btn--primary btn--sm" onClick={closeMobile}>
                Create Account
              </Link>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
