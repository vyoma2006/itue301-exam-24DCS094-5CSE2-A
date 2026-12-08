import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../utils/api.js';
import { CalendarIcon, ClockIcon, UserIcon, VideoIcon } from '../components/Icons.jsx';

const STATUS_COLORS = {
  booked: { color: '#1d4ed8', bg: '#dbeafe' },
  'checked-in': { color: '#0f766e', bg: '#ccfbf1' },
  'in-consultation': { color: '#c2410c', bg: '#ffedd5' },
  completed: { color: '#15803d', bg: '#dcfce7' },
  cancelled: { color: '#475569', bg: '#e2e8f0' },
};

// Button label for moving each status one step forward
const NEXT_ACTION = {
  booked: 'Check in',
  'checked-in': 'Start consultation',
  'in-consultation': 'Mark completed',
};

function formatDate(value) {
  const d = new Date(value);
  const dd = String(d.getUTCDate()).padStart(2, '0');
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${d.getUTCFullYear()}`;
}

export default function DoctorPanel() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [doctor, setDoctor] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('All');
  const [busyId, setBusyId] = useState(null);

  // returns true if it was a 401 and the user has been logged out
  const handleAuthError = (err) => {
    if (err.status === 401) {
      logout();
      navigate('/');
      return true;
    }
    return false;
  };

  useEffect(() => {
    api('/appointments/doctor', { token })
      .then((res) => {
        setDoctor(res.doctor);
        setAppointments(res.data);
      })
      .catch((err) => {
        if (!handleAuthError(err)) setError(err.message || 'Unable to load appointments.');
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const advance = async (a) => {
    setBusyId(a._id);
    try {
      const res = await api(`/appointments/${a._id}/status`, { method: 'PATCH', token });
      setAppointments((prev) => prev.map((x) => (x._id === res.data._id ? res.data : x)));
    } catch (err) {
      if (!handleAuthError(err)) alert(err.message);
    } finally {
      setBusyId(null);
    }
  };

  const toggleAvailability = async () => {
    try {
      const res = await api(`/doctors/${doctor.id}`, { method: 'PATCH', token });
      setDoctor((d) => ({ ...d, isAvailable: res.data.isAvailable }));
    } catch (err) {
      if (!handleAuthError(err)) alert(err.message);
    }
  };

  const visible = appointments.filter((a) => filter === 'All' || a.status === filter);
  const count = (...s) => appointments.filter((a) => s.includes(a.status)).length;

  if (loading) return <div className="loader"><div className="spinner" /> Loading your appointments…</div>;
  if (error) return <div className="alert alert-error">{error}</div>;

  return (
    <>
      <div className="page-head page-head-row">
        <div>
          <h1>Doctor Panel</h1>
          <p>{doctor?.name} · {doctor?.specialization}</p>
        </div>
        <button className={`btn ${doctor?.isAvailable ? 'btn-ghost' : ''}`} onClick={toggleAvailability}>
          {doctor?.isAvailable ? 'Available for bookings · Pause' : 'Not accepting bookings · Resume'}
        </button>
      </div>

      <div className="stats">
        <div className="stat"><strong>{appointments.length}</strong><span>Total</span></div>
        <div className="stat"><strong>{count('booked')}</strong><span>Waiting</span></div>
        <div className="stat"><strong>{count('checked-in', 'in-consultation')}</strong><span>In progress</span></div>
        <div className="stat"><strong>{count('completed')}</strong><span>Completed</span></div>
      </div>

      <div className="toolbar">
        <label className="field"><span>Status</span>
          <select className="input" value={filter} onChange={(e) => setFilter(e.target.value)}>
            {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <span className="count">Showing {visible.length} of {appointments.length}</span>
      </div>

      {visible.length === 0 ? (
        <div className="empty">
          <h3>No appointments found</h3>
          <p>Appointments booked with you will appear here.</p>
        </div>
      ) : (
        <div className="surface table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Patient</th><th>Date</th><th>Time</th><th>Visit</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((a) => {
                const palette = STATUS_COLORS[a.status] || STATUS_COLORS.cancelled;
                return (
                  <tr key={a._id}>
                    <td>
                      <strong>{a.patientId?.name || 'Unknown patient'}</strong>
                      <div className="sub-text">{a.patientId?.phone}</div>
                      <div className="sub-text">{a.patientId?.email}</div>
                    </td>
                    <td><span className="detail"><CalendarIcon /> {formatDate(a.date)}</span></td>
                    <td><span className="detail"><ClockIcon /> {a.timeSlot}</span></td>
                    <td>
                      <span className="detail">
                        {a.visitType === 'video' ? <VideoIcon /> : <UserIcon />} {a.visitType}
                      </span>
                    </td>
                    <td><span className="pill" style={{ color: palette.color, background: palette.bg }}>{a.status}</span></td>
                    <td>
                      {NEXT_ACTION[a.status] ? (
                        <button className="btn btn-sm" disabled={busyId === a._id} onClick={() => advance(a)}>
                          {busyId === a._id ? 'Updating…' : NEXT_ACTION[a.status]}
                        </button>
                      ) : (
                        <span className="sub-text">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}