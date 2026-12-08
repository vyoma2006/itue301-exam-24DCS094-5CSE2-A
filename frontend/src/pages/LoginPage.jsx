import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../utils/api.js';
import { LogoIcon } from '../components/Icons.jsx';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState(null); // { ok, text }
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const switchMode = (m) => {
    setMode(m);
    setMessage(null);
  };

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    try {
      if (mode === 'register') {
        await api('/auth/register', { method: 'POST', body: form });
        setMode('login');
        setMessage({ ok: true, text: 'Account created! Please log in.' });
      } else {
        const data = await api('/auth/login', {
          method: 'POST',
          body: { email: form.email, password: form.password },
        });
        login({ user: data.user, token: data.token });
        navigate(data.user.role === 'doctor' ? '/doctor' : '/book');
      }
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-hero">
        <LogoIcon size={44} />
        <div>
          <h1>Healthcare, without the waiting room.</h1>
          <p style={{ marginTop: 12 }}>Book your doctor in seconds and track every visit from one place.</p>
        </div>
        <ul className="auth-points">
          <li>Instant slot booking, no double bookings</li>
          <li>Save 20% on video consultations</li>
          <li>Track your appointment status live</li>
        </ul>
      </div>

      <form className="auth-form" onSubmit={submit}>
        <h2>{mode === 'login' ? 'Welcome back' : 'Create your account'}</h2>
        <p className="sub">{mode === 'login' ? 'Sign in to manage your appointments.' : 'Register as a patient to get started.'}</p>

        <div className="tabs">
          <button type="button" className={mode === 'login' ? 'active' : ''} onClick={() => switchMode('login')}>Login</button>
          <button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => switchMode('register')}>Register</button>
        </div>

        <div className="form-stack">
          {mode === 'register' && (
            <>
              <label className="field"><span>Full name</span>
                <input className="input" name="name" value={form.name} onChange={onChange} placeholder="Your full name" required />
              </label>
              <label className="field"><span>Phone</span>
                <input className="input" name="phone" value={form.phone} onChange={onChange} placeholder="10-digit mobile number" />
              </label>
            </>
          )}
          <label className="field"><span>Email</span>
            <input className="input" type="email" name="email" value={form.email} onChange={onChange} placeholder="you@example.com" required />
          </label>
          <label className="field"><span>Password</span>
            <input className="input" type="password" name="password" value={form.password} onChange={onChange} placeholder="Minimum 6 characters" required />
          </label>

          {message && <div className={`alert ${message.ok ? 'alert-success' : 'alert-error'}`}>{message.text}</div>}

          <button className="btn btn-block" type="submit" disabled={loading}>
            {loading ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}
          </button>
        </div>
      </form>
    </div>
  );
}