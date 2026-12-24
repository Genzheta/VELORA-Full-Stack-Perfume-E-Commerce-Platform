import { Navigate, Route, Routes, Link } from 'react-router-dom';
import { AppLayout } from '../components/layout/AppLayout.jsx';
import { PagePlaceholder } from '../components/common/PagePlaceholder.jsx';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute.jsx';
import { AdminRoute } from '../features/auth/components/AdminRoute.jsx';
import { LoginPage } from '../features/auth/pages/LoginPage.jsx';
import { RegisterPage } from '../features/auth/pages/RegisterPage.jsx';
import { AccountPage } from '../features/auth/pages/AccountPage.jsx';
import { AdminDashboardPage } from '../features/auth/pages/AdminDashboardPage.jsx';
import { AdminUsersPage } from '../features/auth/pages/AdminUsersPage.jsx';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        {/* M02 – Home, Catalogue & Product Details (integrated via M02 branch) */}
        <Route
          path="/"
          element={
            <PagePlaceholder
              title="VELORA — Fine Fragrances"
              owner="M02: Home & Catalogue"
              branch="feature/m02-home-products"
              description="The storefront landing page and featured fragrances are owned by Member 2 and will connect here upon integration."
              primaryAction={
                <Link to="/register" className="btn btn--primary">
                  Create Customer Account
                </Link>
              }
            />
          }
        />
        <Route
          path="/shop"
          element={
            <PagePlaceholder
              title="Perfume Catalogue"
              owner="M02: Home & Catalogue"
              branch="feature/m02-home-products"
              description="Browse, search, filter, and sort perfumes once Member 2 merges the catalogue module."
            />
          }
        />
        <Route
          path="/products/:id"
          element={
            <PagePlaceholder
              title="Perfume Details"
              owner="M02: Home & Catalogue"
              branch="feature/m02-home-products"
              description="Detailed fragrance notes, stock availability, and verified reviews will appear here."
            />
          }
        />
        <Route
          path="/compare"
          element={
            <PagePlaceholder
              title="Compare Fragrances"
              owner="M02: Home & Catalogue"
              branch="feature/m02-home-products"
              description="Side-by-side fragrance comparison owned by Member 2."
            />
          }
        />

        {/* M01 – Accounts & Authentication */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/account"
          element={
            <ProtectedRoute>
              <AccountPage />
            </ProtectedRoute>
          }
        />

        {/* M03 – Shopping Cart */}
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <PagePlaceholder
                title="Shopping Cart"
                owner="M03: Shopping Cart"
                branch="feature/m03-shopping-cart"
                description="Persistent cart items, quantity controls, and LKR subtotal calculation owned by Member 3."
              />
            </ProtectedRoute>
          }
        />

        {/* M04 – Checkout & Orders */}
        <Route
          path="/checkout"
          element={
            <ProtectedRoute>
              <PagePlaceholder
                title="Checkout"
                owner="M04: Checkout & Orders"
                branch="feature/m04-orders-checkout"
                description="Delivery address form, order summary, and stock reservation owned by Member 4."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <PagePlaceholder
                title="Order History"
                owner="M04: Checkout & Orders"
                branch="feature/m04-orders-checkout"
                description="Customer order history and live delivery tracking owned by Member 4."
              />
            </ProtectedRoute>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <ProtectedRoute>
              <PagePlaceholder
                title="Order Details & Tracking"
                owner="M04: Checkout & Orders"
                branch="feature/m04-orders-checkout"
                description="Order status timeline and delivery tracking owned by Member 4."
              />
            </ProtectedRoute>
          }
        />

        {/* M05 – Payments */}
        <Route
          path="/payment/:orderId"
          element={
            <ProtectedRoute>
              <PagePlaceholder
                title="Sandbox Payment"
                owner="M05: Payments"
                branch="feature/m05-payments"
                description="PayHere Sandbox payment initiation and verified result page owned by Member 5."
              />
            </ProtectedRoute>
          }
        />

        {/* M01 – Admin Dashboard & User Management */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboardPage />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUsersPage />
            </AdminRoute>
          }
        />

        {/* M02/M04/M05/M06 – Admin Feature Routes */}
        <Route
          path="/admin/products"
          element={
            <AdminRoute>
              <PagePlaceholder
                title="Admin Product Management"
                owner="M02: Home & Catalogue"
                branch="feature/m02-home-products"
                description="Admin perfume creation, editing, and archiving owned by Member 2."
                primaryAction={
                  <Link to="/admin" className="btn btn--secondary">
                    Back to Admin Dashboard
                  </Link>
                }
              />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/orders"
          element={
            <AdminRoute>
              <PagePlaceholder
                title="Admin Order Management"
                owner="M04: Checkout & Orders"
                branch="feature/m04-orders-checkout"
                description="Admin order list and status transitions owned by Member 4."
                primaryAction={
                  <Link to="/admin" className="btn btn--secondary">
                    Back to Admin Dashboard
                  </Link>
                }
              />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/payments"
          element={
            <AdminRoute>
              <PagePlaceholder
                title="Admin Payment Management"
                owner="M05: Payments"
                branch="feature/m05-payments"
                description="Admin payment inspection and refund handling owned by Member 5."
                primaryAction={
                  <Link to="/admin" className="btn btn--secondary">
                    Back to Admin Dashboard
                  </Link>
                }
              />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/reviews"
          element={
            <AdminRoute>
              <PagePlaceholder
                title="Admin Review Moderation"
                owner="M06: Customer Reviews"
                branch="feature/m06-reviews"
                description="Approve or reject verified customer reviews owned by Member 6."
                primaryAction={
                  <Link to="/admin" className="btn btn--secondary">
                    Back to Admin Dashboard
                  </Link>
                }
              />
            </AdminRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
