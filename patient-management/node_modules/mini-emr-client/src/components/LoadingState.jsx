export default function LoadingState({ label = "Loading..." }) {
  return (
    <div className="loading-state">
      <strong>{label}</strong>
    </div>
  );
}
