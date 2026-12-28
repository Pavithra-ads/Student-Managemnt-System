import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';

const initials = (first, last) => `${first?.[0] || ''}${last?.[0] || ''}`.toUpperCase();

export default function Students() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 10, search });
    api(`/students?${params}`)
      .then((res) => {
        setStudents(res.data);
        setTotalPages(res.totalPages);
        setTotal(res.total);
        setError('');
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [page, search]);

  const handleSearch = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  return (
    <div>
      <header className="page-header">
        <div>
          <h1>Students</h1>
          <p>{total} {total === 1 ? 'student' : 'students'} registered</p>
        </div>
        <div className="header-actions">
          <a className="export-link" href="/api/students/export" download>Export CSV</a>
          <Link className="btn" to="/students/new">Add student</Link>
        </div>
      </header>

      <div className="toolbar">
        <input
          className="search"
          type="text"
          placeholder="Search by name, ID or email"
          value={search}
          onChange={handleSearch}
        />
      </div>

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p>Loading students...</p>
      ) : students.length === 0 ? (
        <div className="empty-state">
          <h2>No students found</h2>
          <p>Try a different search, or add a new student.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table className="students-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>ID</th>
                <th>Email</th>
                <th>Department</th>
                <th>Year</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {students.map((s) => (
                <tr key={s.id}>
                  <td>
                    <div className="name-cell">
                      <span className="mini-avatar">{initials(s.first_name, s.last_name)}</span>
                      <strong>{s.first_name} {s.last_name}</strong>
                    </div>
                  </td>
                  <td><span className="code">{s.student_code}</span></td>
                  <td>{s.email}</td>
                  <td><span className="badge">{s.department}</span></td>
                  <td>Year {s.year}</td>
                  <td className="actions">
                    <Link to={`/students/${s.id}/edit`}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="pagination">
        <button className="btn-ghost" disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </button>
        <span>Page {page} of {totalPages}</span>
        <button className="btn-ghost" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
          Next
        </button>
      </div>
    </div>
  );
}