export default function EmptyState({ title, body }) {
  return (
    <div className="empty-panel">
      <strong>{title}</strong>
      <p>{body}</p>
    </div>
  );
}
