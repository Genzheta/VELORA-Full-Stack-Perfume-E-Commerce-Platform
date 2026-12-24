import { useEffect, useState } from 'react';
import { Modal } from '../../../components/common/Modal.jsx';
import { FormField } from '../../../components/forms/FormField.jsx';
import { Button } from '../../../components/common/Button.jsx';
import { Alert } from '../../../components/common/Alert.jsx';
import { formatDateTime } from '../../../utils/formatters.js';

export function UserDetailsModal({
  user,
  currentAdminId,
  isOpen,
  onClose,
  onSave,
}) {
  const [name, setName] = useState('');
  const [role, setRole] = useState('customer');
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setRole(user.role || 'customer');
      setIsActive(user.isActive !== false);
      setError('');
    }
  }, [user]);

  if (!user) return null;

  const isSelf = currentAdminId && user.id === currentAdminId;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await onSave(user.id, {
        name: trimmedName,
        role,
        isActive,
      });
      onClose();
    } catch (err) {
      setError(err?.message || 'Could not update user.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Manage User Account"
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={submitting}>
            Cancel
          </Button>
          <Button type="submit" form="admin-edit-user-form" disabled={submitting}>
            {submitting ? 'Saving…' : 'Save Changes'}
          </Button>
        </>
      }
    >
      <form id="admin-edit-user-form" onSubmit={handleSubmit} className="auth-form">
        {error && <Alert variant="error">{error}</Alert>}

        {isSelf && (
          <Alert variant="warning">
            You are viewing your own administrator account. Avoid removing your own admin role or
            deactivating yourself.
          </Alert>
        )}

        <FormField
          id="admin-user-name"
          label="Full Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />

        <FormField
          id="admin-user-email"
          label="Email Address"
          value={user.email || ''}
          disabled
          hint="Email addresses cannot be changed from user management."
        />

        <FormField
          id="admin-user-role"
          label="Account Role"
          as="select"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          disabled={isSelf}
        >
          <option value="customer">Customer</option>
          <option value="admin">Administrator</option>
        </FormField>

        <FormField
          id="admin-user-status"
          label="Account Status"
          as="select"
          value={isActive ? 'active' : 'inactive'}
          onChange={(e) => setIsActive(e.target.value === 'active')}
          disabled={isSelf}
        >
          <option value="active">Active</option>
          <option value="inactive">Deactivated</option>
        </FormField>

        <div
          style={{
            fontSize: '0.82rem',
            color: 'var(--color-ink-secondary)',
            backgroundColor: 'var(--color-surface-subtle)',
            padding: '0.75rem 0.9rem',
            borderRadius: 'var(--radius-sm)',
          }}
        >
          <div>
            <strong>User ID:</strong> {user.id}
          </div>
          <div>
            <strong>Created:</strong> {formatDateTime(user.createdAt)}
          </div>
          <div>
            <strong>Updated:</strong> {formatDateTime(user.updatedAt)}
          </div>
        </div>
      </form>
    </Modal>
  );
}
