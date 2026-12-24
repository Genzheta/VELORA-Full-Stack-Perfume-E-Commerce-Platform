import { AlertCircle, CheckCircle2, Info, AlertTriangle } from 'lucide-react';

const ICONS = {
  error: AlertCircle,
  success: CheckCircle2,
  info: Info,
  warning: AlertTriangle,
};

export function Alert({ variant = 'info', title, children, role }) {
  const Icon = ICONS[variant] || Info;
  const computedRole = role || (variant === 'error' ? 'alert' : 'status');

  return (
    <div className={`alert alert--${variant}`} role={computedRole}>
      <Icon size={18} aria-hidden="true" style={{ flexShrink: 0, marginTop: '2px' }} />
      <div className="alert__content">
        {title && <div className="alert__title">{title}</div>}
        <div>{children}</div>
      </div>
    </div>
  );
}
