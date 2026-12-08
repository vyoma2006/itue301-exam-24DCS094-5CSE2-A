import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../utils/api.js';
import AppointmentCard from '../components/AppointmentCard.jsx';

export default function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');

  useEffect(() => {
    api('/appointments/my', { token })
      .then((res) => setAppointments(res.data))
      .catch((err) => {
        if (err.status === 401) {
          logout();
          navigate('/');
        } else {
          setError('Unable to load your appointments. Please try again.');
        }
      })
      .finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCancel = async (appointmentNo) => {
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);
    if (!window.confirm(`Cancel appointment ${appointmentNo}?`)) return;
    try {
      const res = await api(`/appointments/${target._id}/cancel`, { method: 'PATCH', token });
      // update only this appointment from the response (no full re-fetch)
      setAppointments((prev) => prev.map((a) => (a._id === res.data._id ? res.data : a)));
    } catch (err) {
      alert(err.message);
    }
  };

  // Client-side filters on the already-fetched array
  const visible = appointments.filter(
    (a) => (status === 'All' || a.status === status) && (type === 'All' || a.visitType === type)
  );

  const upcoming = appointments.filter((a) => a.status === 'booked').length;
  const completed = appointments.filter((a) => a.status === 'completed').length;

  return (
    <>
      <div className="page-head">
        <h1>My appointments</h1>
        <p>View, filter and manage all your bookings.</p>
      </div>

      {loading && (
        <div className="grid">
          {[1, 2, 3].map((n) => <div className="skeleton" key={n} />)}
        </div>
      )}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && (
        <>
          <div className="stats">
            <div className="stat"><strong>{appointments.length}</strong><span>Total</span></div>
            <div className="stat"><strong>{upcoming}</strong><span>Upcoming</span></div>
            <div className="stat"><strong>{completed}</strong><span>Completed</span></div>
          </div>

          <div className="toolbar">
            <label className="field"><span>Status</span>
              <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
                {['All', 'booked', 'checked-in', 'in-consultation', 'completed', 'cancelled'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <label className="field"><span>Visit type</span>
              <select className="input" value={type} onChange={(e) => setType(e.target.value)}>
                {['All', 'in-person', 'video'].map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <span className="count">Showing {visible.length} of {appointments.length}</span>
          </div>

          {visible.length === 0 ? (
            <div className="empty">
              <h3>No appointments found</h3>
              <p>Try changing the filters or <Link to="/book" style={{ color: 'var(--primary-dark)', fontWeight: 600 }}>book a new appointment</Link>.</p>
            </div>
          ) : (
            <div className="grid">
              {visible.map((a) => (
                <AppointmentCard
                  key={a._id}
                  appointmentNo={a.appointmentNo}
                  doctorName={a.doctorId?.name}
                  date={a.date}
                  timeSlot={a.timeSlot}
                  visitType={a.visitType}
                  status={a.status}
                  fee={a.fee}
                  onCancel={handleCancel}
                />
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}