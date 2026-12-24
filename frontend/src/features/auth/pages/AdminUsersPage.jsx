import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Search, UserCog, UserX, UserCheck } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth.js';
import { authService } from '../services/authService.js';
import { Card } from '../../../components/common/Card.jsx';
import { Badge } from '../../../components/common/Badge.jsx';
import { Alert } from '../../../components/common/Alert.jsx';
import { Button } from '../../../components/common/Button.jsx';
import { LoadingSpinner } from '../../../components/common/LoadingSpinner.jsx';
import { EmptyState } from '../../../components/common/EmptyState.jsx';
import { FormField } from '../../../components/forms/FormField.jsx';
import { UserDetailsModal } from '../components/UserDetailsModal.jsx';
import { formatDateTime } from '../../../utils/formatters.js';
import '../styles/auth.css';

const PAGE_SIZE = 10;

export function AdminUsersPage() {
  const { user: currentAdmin } = useAuth();

  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');

  const [selectedUser, setSelectedUser] = useState(null);
  const [busyUserId, setBusyUserId] = useState(null);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await authService.listUsers({
        page,
        limit: PAGE_SIZE,
        q: appliedSearch,
        role: roleFilter,
        isActive: statusFilter,
      });
      setUsers(result.items);
      setTotal(result.total);
    } catch (err) {
      setError(err?.message || 'Unable to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, appliedSearch, roleFilter, statusFilter]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  function handleSearchSubmit(event) {
    event.preventDefault();
    setPage(1);
    setAppliedSearch(searchInput.trim());
  }

  async function handleOpenUser(userRow) {
    setActionMessage('');
    try {
      const freshUser = await authService.getUserById(userRow.id);
      setSelectedUser(freshUser || userRow);
    } catch {
      setSelectedUser(userRow);
    }
  }

  async function handleSaveUser(userId, updates) {
    const updated = await authService.updateUser(userId, updates);
    setUsers((prev) =>
      prev.map((item) => (item.id === userId ? { ...item, ...updated } : item))
    );
    setActionMessage(`Updated account for ${updated?.name || 'user'}.`);
  }

  async function handleToggleActive(userRow) {
    setActionMessage('');
    setError('');
    setBusyUserId(userRow.id);
    try {
      const isCurrentlyActive = userRow.isActive !== false;
      const updated = isCurrentlyActive
        ? await authService.deactivateUser(userRow.id)
        : await authService.updateUser(userRow.id, { isActive: true });

      setUsers((prev) =>
        prev.map((item) =>
          item.id === userRow.id
            ? { ...item, ...(updated || {}), isActive: !isCurrentlyActive }
            : item
        )
      );
      setActionMessage(
        `${userRow.name} has been ${isCurrentlyActive ? 'deactivated' : 'reactivated'}.`
      );
    } catch (err) {
      setError(err?.message || 'Could not change account status.');
    } finally {
      setBusyUserId(null);
    }
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <section className="container">
      <div className="page-header">
        <div>
          <div className="page-header__eyebrow">M01 User Administration</div>
          <h1 className="page-header__title">User Management</h1>
          <p className="page-header__subtitle">
            Search accounts, inspect roles, and safely deactivate or reactivate users.
          </p>
        </div>

        <Link to="/admin" className="btn btn--secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to Dashboard</span>
        </Link>
      </div>

      <Card padded={false}>
        <div style={{ padding: '1.25rem 1.25rem 0' }}>
          <form className="users-toolbar" onSubmit={handleSearchSubmit}>
            <div className="users-toolbar__search">
              <FormField
                id="users-search"
                label="Search Users"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search by name or email…"
              />
            </div>

            <div className="users-toolbar__filter">
              <FormField
                id="users-role-filter"
                label="Role"
                as="select"
                value={roleFilter}
                onChange={(e) => {
                  setPage(1);
                  setRoleFilter(e.target.value);
                }}
              >
                <option value="">All Roles</option>
                <option value="customer">Customer</option>
                <option value="admin">Administrator</option>
              </FormField>
            </div>

            <div className="users-toolbar__filter">
              <FormField
                id="users-status-filter"
                label="Status"
                as="select"
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value);
                }}
              >
                <option value="">All Statuses</option>
                <option value="true">Active</option>
                <option value="false">Deactivated</option>
              </FormField>
            </div>

            <Button type="submit" variant="primary">
              <Search size={16} aria-hidden="true" />
              <span>Filter</span>
            </Button>
          </form>

          {actionMessage && (
            <div style={{ marginBottom: '1rem' }}>
              <Alert variant="success">{actionMessage}</Alert>
            </div>
          )}

          {error && (
            <div style={{ marginBottom: '1rem' }}>
              <Alert variant="error" title="Could not complete request">
                {error}
              </Alert>
            </div>
          )}
        </div>

        {loading ? (
          <LoadingSpinner label="Loading user directory…" />
        ) : users.length === 0 ? (
          <div style={{ padding: '1.25rem' }}>
            <EmptyState
              title="No matching users found"
              description="Adjust your search or filter criteria, or confirm that user accounts exist in the database."
              action={
                (appliedSearch || roleFilter || statusFilter) && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearchInput('');
                      setAppliedSearch('');
                      setRoleFilter('');
                      setStatusFilter('');
                      setPage(1);
                    }}
                  >
                    Reset Filters
                  </Button>
                )
              }
            />
          </div>
        ) : (
          <>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((userRow) => {
                    const isActive = userRow.isActive !== false;
                    const isSelf = currentAdmin?.id === userRow.id;
                    const isBusy = busyUserId === userRow.id;

                    return (
                      <tr key={userRow.id}>
                        <td>
                          <strong>{userRow.name}</strong>
                          {isSelf && (
                            <span
                              style={{
                                marginLeft: '0.4rem',
                                fontSize: '0.78rem',
                                color: 'var(--color-ink-muted)',
                              }}
                            >
                              (You)
                            </span>
                          )}
                        </td>
                        <td>{userRow.email}</td>
                        <td>
                          <Badge variant={userRow.role === 'admin' ? 'gold' : 'neutral'}>
                            {userRow.role || 'customer'}
                          </Badge>
                        </td>
                        <td>
                          <Badge variant={isActive ? 'success' : 'danger'}>
                            {isActive ? 'Active' : 'Deactivated'}
                          </Badge>
                        </td>
                        <td>{formatDateTime(userRow.createdAt)}</td>
                        <td>
                          <div className="data-table__actions">
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleOpenUser(userRow)}
                            >
                              <UserCog size={14} aria-hidden="true" />
                              <span>Manage</span>
                            </Button>

                            {!isSelf && (
                              <Button
                                variant={isActive ? 'danger' : 'secondary'}
                                size="sm"
                                disabled={isBusy}
                                onClick={() => handleToggleActive(userRow)}
                              >
                                {isActive ? (
                                  <>
                                    <UserX size={14} aria-hidden="true" />
                                    <span>{isBusy ? 'Updating…' : 'Deactivate'}</span>
                                  </>
                                ) : (
                                  <>
                                    <UserCheck size={14} aria-hidden="true" />
                                    <span>{isBusy ? 'Updating…' : 'Reactivate'}</span>
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pagination-bar">
              <span>
                Showing page {page} of {totalPages} ({total} total users)
              </span>
              <div className="pagination-bar__controls">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </Card>

      <UserDetailsModal
        user={selectedUser}
        currentAdminId={currentAdmin?.id}
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        onSave={handleSaveUser}
      />
    </section>
  );
}
