import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function StudentEdit() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api(`/students/${id}`)
      .then((s) =>
        setForm({
          first_name: s.first_name || '',
          last_name: s.last_name || '',
          email: s.email || '',
          phone: s.phone || '',
          date_of_birth: s.date_of_birth ? s.date_of_birth.slice(0, 10) : '',
          department: s.department || '',
          year: s.year,
          address: s.address || '',
        })
      )
      .catch((err) => setError(err.message));
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    const body = Object.fromEntries(
      Object.entries({ ...form, year: Number(form.year) }).map(([k, v]) => [k, v === '' ? null : v])
    );
    try {
      await api(`/students/${id}`, { method: 'PUT', body });
      navigate('/students');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this student? This cannot be undone.')) return;
    setError('');
    try {
      await api(`/students/${id}`, { method: 'DELETE' });
      navigate('/students');
    } catch (err) {
      setError(err.message);
    }
  };

  if (!form) {
    return (
      <div className="page">
        {error ? <p className="error">{error}</p> : <p>Loading...</p>}
      </div>
    );
  }

  return (
    <div className="page">
      <h1>Edit student</h1>
      <form className="student-form" onSubmit={handleSubmit}>
        <label>First name<input name="first_name" value={form.first_name} onChange={handleChange} required /></label>
        <label>Last name<input name="last_name" value={form.last_name} onChange={handleChange} required /></label>
        <label>Email<input type="email" name="email" value={form.email} onChange={handleChange} required /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={handleChange} /></label>
        <label>Date of birth<input type="date" name="date_of_birth" value={form.date_of_birth} onChange={handleChange} /></label>
        <label>Department<input name="department" value={form.department} onChange={handleChange} required /></label>
        <label>
          Year
          <select name="year" value={form.year} onChange={handleChange}>
            <option value={1}>1</option>
            <option value={2}>2</option>
            <option value={3}>3</option>
            <option value={4}>4</option>
          </select>
        </label>
        <label>Address<input name="address" value={form.address} onChange={handleChange} /></label>
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save changes'}</button>
      </form>
      {user?.role === 'admin' && (
        <button className="danger" type="button" onClick={handleDelete}>Delete student</button>
      )}
    </div>
  );
}
