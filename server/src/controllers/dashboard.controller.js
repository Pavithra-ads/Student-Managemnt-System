const pool = require('../config/db');

const getStats = async (req, res, next) => {
  try {
    const [total, byDepartment, byYear, recent] = await Promise.all([
      pool.query('select count(*)::int as total from students'),
      pool.query('select department, count(*)::int as count from students group by department order by count desc'),
      pool.query('select year, count(*)::int as count from students group by year order by year'),
      pool.query('select id, student_code, first_name, last_name, department, year, created_at from students order by created_at desc limit 5'),
    ]);
    res.json({
      total: total.rows[0].total,
      byDepartment: byDepartment.rows,
      byYear: byYear.rows,
      recent: recent.rows,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getStats };
