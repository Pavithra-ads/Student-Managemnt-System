import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/dashboard')
      .then(setStats)
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!stats) return <div className="page"><p>Loading...</p></div>;

  const byYear = stats.byYear.map((y) => ({ name: `Year ${y.year}`, count: y.count }));

  return (
    <div className="page">
      <h1>Welcome, {user.name}</h1>

      <div className="stat-grid">
        <div className="stat-card">
          <span>Total students</span>
          <strong>{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span>Departments</span>
          <strong>{stats.byDepartment.length}</strong>
        </div>
      </div>

      <div className="chart-grid">
        <div className="chart-card">
          <h2>Students by department</h2>
          {stats.byDepartment.length === 0 ? (
            <p>No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={stats.byDepartment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h2>Students by year</h2>
          {byYear.length === 0 ? (
            <p>No data yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={byYear}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="chart-card">
        <h2>Recent registrations</h2>
        {stats.recent.length === 0 ? (
          <p>No students yet. <Link to="/students/new">Add one</Link>.</p>
        ) : (
          <table className="students-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Department</th>
                <th>Year</th>
              </tr>
            </thead>
            <tbody>
              {stats.recent.map((s) => (
                <tr key={s.id}>
                  <td>{s.student_code}</td>
                  <td>{s.first_name} {s.last_name}</td>
                  <td>{s.department}</td>
                  <td>{s.year}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
