import { CalendarIcon, ClockIcon, UserIcon, VideoIcon } from './Icons.jsx';

// Colour-map object: status -> text colour + soft background
const STATUS_COLORS = {
  booked: { color: '#1d4ed8', bg: '#dbeafe' },
  'checked-in': { color: '#0f766e', bg: '#ccfbf1' },
  'in-consultation': { color: '#c2410c', bg: '#ffedd5' },
  completed: { color: '#15803d', bg: '#dcfce7' },
  cancelled: { color: '#475569', bg: '#e2e8f0' },
};

function formatDate(value) {
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

// Presentational only: receives data + onCancel, never calls the API itself
export default function AppointmentCard({
  appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel,
}) {
  const palette = STATUS_COLORS[status] || STATUS_COLORS.cancelled;
  const initial = (doctorName || '?').replace('Dr. ', '').charAt(0);

  return (
    <div className="card">
      <div className="card-head">
        <span className="card-no">#{appointmentNo}</span>
        <span className="pill" style={{ color: palette.color, background: palette.bg }}>{status}</span>
      </div>

      <div className="card-doctor">
        <div className="avatar">{initial}</div>
        <strong>{doctorName}</strong>
      </div>

      <div className="card-details">
        <div className="detail"><CalendarIcon /> {formatDate(date)}</div>
        <div className="detail"><ClockIcon /> {timeSlot}</div>
        <div className="detail">
          {visitType === 'video' ? <VideoIcon /> : <UserIcon />} {visitType}
          {visitType === 'video' && <span className="tag">VIDEO</span>}
        </div>
      </div>

      <div className="card-foot">
        <div className="card-fee">
          <small>Consultation fee</small>
          <strong>₹{fee}</strong>
        </div>
        {status === 'booked' && (
          <button className="btn btn-danger-outline" onClick={() => onCancel(appointmentNo)}>Cancel</button>
        )}
      </div>
    </div>
  );
}