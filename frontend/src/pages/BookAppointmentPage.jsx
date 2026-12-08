import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../utils/api.js';
import { UserIcon, VideoIcon } from '../components/Icons.jsx';

const SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];

export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(SLOTS[0]);
  const [visitType, setVisitType] = useState('in-person');
  const [result, setResult] = useState(null); // { ok, text }

  useEffect(() => {
    api('/doctors')
      .then((res) => setDoctors(res.data))
      .catch(() => setResult({ ok: false, text: 'Unable to load doctors.' }))
      .finally(() => setLoading(false));
  }, []);

  // Derived during render (no separate state variable)
  const selectedDoctor = doctors.find((d) => d._id === doctor);
  const payableFee = selectedDoctor
    ? Math.round(selectedDoctor.consultationFee * (visitType === 'video' ? 0.8 : 1))
    : 0;
  const saving = selectedDoctor && visitType === 'video' ? selectedDoctor.consultationFee - payableFee : 0;
  const today = new Date().toISOString().slice(0, 10);

  const submit = async (e) => {
    e.preventDefault();
    setResult(null);
    setSubmitting(true);
    try {
      const res = await api('/appointments', {
        method: 'POST',
        token,
        body: { doctorId: doctor, date, timeSlot, visitType },
      });
      setResult({ ok: true, text: `Booked successfully! Your appointment number is ${res.data.appointmentNo}` });
    } catch (err) {
      setResult({ ok: false, text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loader"><div className="spinner" /> Loading doctors…</div>;
  }

  return (
    <>
      <div className="page-head">
        <h1>Book an appointment</h1>
        <p>Choose your doctor, date and a time that works for you.</p>
      </div>

      <div className="book-grid">
        <form className="surface form-stack" onSubmit={submit}>
          <label className="field"><span>Doctor</span>
            <select className="input" value={doctor} onChange={(e) => setDoctor(e.target.value)} required>
              <option value="">Select a doctor</option>
              {doctors.map((d) => (
                <option key={d._id} value={d._id} disabled={!d.isAvailable}>
                  {d.name} · {d.specialization} · ₹{d.consultationFee}{!d.isAvailable ? ' (unavailable)' : ''}
                </option>
              ))}
            </select>
          </label>

          <label className="field"><span>Date</span>
            <input className="input" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>

          <div className="field">
            <span className="field-label">Time slot</span>
            <div className="chips">
              {SLOTS.map((s) => (
                <button type="button" key={s} className={`chip ${timeSlot === s ? 'active' : ''}`} onClick={() => setTimeSlot(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="field-label">Visit type</span>
            <div className="segmented">
              <button type="button" className={visitType === 'in-person' ? 'active' : ''} onClick={() => setVisitType('in-person')}>
                <UserIcon /> In-person
              </button>
              <button type="button" className={visitType === 'video' ? 'active' : ''} onClick={() => setVisitType('video')}>
                <VideoIcon /> Video (20% off)
              </button>
            </div>
          </div>

          {result && <div className={`alert ${result.ok ? 'alert-success' : 'alert-error'}`}>{result.text}</div>}

          <button className="btn btn-block" type="submit" disabled={submitting}>
            {submitting ? 'Booking…' : 'Confirm booking'}
          </button>
        </form>

        <aside className="surface summary">
          <h3>Booking summary</h3>
          <div className="summary-row"><span>Doctor</span><span>{selectedDoctor?.name || '-'}</span></div>
          <div className="summary-row"><span>Speciality</span><span>{selectedDoctor?.specialization || '-'}</span></div>
          <div className="summary-row"><span>Date</span><span>{date ? date.split('-').reverse().join('/') : '-'}</span></div>
          <div className="summary-row"><span>Time</span><span>{timeSlot}</span></div>
          <div className="summary-row"><span>Visit</span><span style={{ textTransform: 'capitalize' }}>{visitType}</span></div>

          <div className="fee-box">
            <span>Payable fee: </span>
            <strong>₹{payableFee}</strong>
          </div>
          {saving > 0 && <p className="saving">You save ₹{saving} with a video visit</p>}
        </aside>
      </div>
    </>
  );
}