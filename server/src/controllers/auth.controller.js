const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const cookieOptions = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 1000 * 60 * 60 * 8,
};

const signToken = (user) =>
  jwt.sign({ id: user.id, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '8h' });

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await pool.query('select id from users where email = $1', [email]);
    if (exists.rows.length) return res.status(409).json({ message: 'Email already registered' });
    const hash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      'insert into users (name, email, password_hash) values ($1, $2, $3) returning id, name, email, role',
      [name, email, hash]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { rows } = await pool.query('select * from users where email = $1', [email]);
    const user = rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.cookie('token', signToken(user), cookieOptions);
    res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
  } catch (err) {
    next(err);
  }
};

const logout = (req, res) => {
  res.clearCookie('token', cookieOptions);
  res.json({ message: 'Logged out' });
};

const me = (req, res) => res.json(req.user);

module.exports = { register, login, logout, me };
