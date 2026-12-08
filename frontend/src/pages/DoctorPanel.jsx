export default function DoctorPanel() {
  const steps = ['booked', 'checked-in', 'in-consultation', 'completed'];

  return (
    <>
      <div className="page-head">
        <h1>Doctor Panel</h1>
        <p>Move patients through the visit, one step at a time.</p>
      </div>

      <div className="surface">
        <h3>Status updates</h3>
        <p style={{ color: 'var(--muted)', marginTop: 6 }}>
          Placeholder: appointment status controls will appear here. Statuses only move forward:
        </p>
        <div className="flow">
          {steps.map((s, i) => (
            <span key={s} style={{ display: 'contents' }}>
              <span className="flow-step">{s}</span>
              {i < steps.length - 1 && <span className="flow-arrow">→</span>}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}