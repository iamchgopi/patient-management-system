export default function SectionCard({ title, actions, children }) {
  return (
    <section className="section-card">
      <div className="section-card-header">
        <h2>{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
