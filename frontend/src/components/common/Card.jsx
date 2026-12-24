export function Card({ children, padded = true, className = '' }) {
  const classes = ['card', padded ? 'card--padded' : '', className]
    .filter(Boolean)
    .join(' ');

  return <div className={classes}>{children}</div>;
}
