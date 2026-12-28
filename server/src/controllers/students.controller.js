const pool = require('../config/db');

const listStudents = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit) || 10, 1), 100);
    const offset = (page - 1) * limit;
    const search = req.query.search ? `%${req.query.search.trim()}%` : null;
    const department = req.query.department || null;
    const year = req.query.year ? parseInt(req.query.year) : null;

    const where = `
      where ($1::text is null or (first_name ilike $1 or last_name ilike $1 or student_code ilike $1 or email ilike $1))
        and ($2::text is null or department = $2)
        and ($3::int is null or year = $3)`;

    const params = [search, department, year];

    const [rows, count] = await Promise.all([
      pool.query(
        `select * from students ${where} order by created_at desc limit $4 offset $5`,
        [...params, limit, offset]
      ),
      pool.query(`select count(*)::int as total from students ${where}`, params),
    ]);

    res.json({
      data: rows.rows,
      page,
      limit,
      total: count.rows[0].total,
      totalPages: Math.ceil(count.rows[0].total / limit),
    });
  } catch (err) {
    next(err);
  }
};

const createStudent = async (req, res, next) => {
  try {
    const { student_code, first_name, last_name, email, phone, date_of_birth, department, year, address } = req.body;
    const { rows } = await pool.query(
      `insert into students (student_code, first_name, last_name, email, phone, date_of_birth, department, year, address, created_by)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       returning *`,
      [student_code, first_name, last_name, email, phone || null, date_of_birth || null, department, year, address || null, req.user.id]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'A student with this ID or email already exists' });
    }
    next(err);
  }
};

const getStudent = async (req, res, next) => {
  try {
    const { rows } = await pool.query('select * from students where id = $1', [req.params.id]);
    if (!rows.length) return res.status(404).json({ message: 'Student not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const updateStudent = async (req, res, next) => {
  try {
    const { first_name, last_name, email, phone, date_of_birth, department, year, address } = req.body;
    const { rows } = await pool.query(
      `update students set
         first_name = coalesce($2, first_name),
         last_name = coalesce($3, last_name),
         email = coalesce($4, email),
         phone = coalesce($5, phone),
         date_of_birth = coalesce($6, date_of_birth),
         department = coalesce($7, department),
         year = coalesce($8, year),
         address = coalesce($9, address),
         updated_at = now()
       where id = $1
       returning *`,
      [req.params.id, first_name, last_name, email, phone, date_of_birth, department, year, address]
    );
    if (!rows.length) return res.status(404).json({ message: 'Student not found' });
    res.json(rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ message: 'A student with this email already exists' });
    }
    next(err);
  }
};

const deleteStudent = async (req, res, next) => {
  try {
    const { rowCount } = await pool.query('delete from students where id = $1', [req.params.id]);
    if (!rowCount) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deleted' });
  } catch (err) {
    next(err);
  }
};

const exportStudents = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `select student_code, first_name, last_name, email, phone,
     to_char(date_of_birth, 'YYYY-MM-DD') as date_of_birth,
     department, year, address,
     to_char(created_at, 'YYYY-MM-DD HH24:MI') as created_at
   from students order by student_code`
    );
    const headers = ['student_code', 'first_name', 'last_name', 'email', 'phone', 'date_of_birth', 'department', 'year', 'address', 'created_at'];
    const escape = (v) => {
      if (v === null || v === undefined) return '';
      const s = String(v);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const lines = [headers.join(','), ...rows.map((r) => headers.map((h) => escape(r[h])).join(','))];
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="students.csv"');
    res.send(lines.join('\n'));
  } catch (err) {
    next(err);
  }
};

module.exports = { listStudents, createStudent, getStudent, updateStudent, deleteStudent, exportStudents };
