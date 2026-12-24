import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>
          <span className="footer__brand">VELORA</span>
          <span style={{ marginLeft: '0.75rem' }}>
            Fine Parfumerie &middot; PUSL3120 Full-Stack Platform
          </span>
        </div>

        <div className="footer__links">
          <Link to="/shop">Catalogue</Link>
          <Link to="/cart">Cart</Link>
          <Link to="/account">Account</Link>
          <Link to="/login">Sign In</Link>
        </div>
      </div>
    </footer>
  );
}
