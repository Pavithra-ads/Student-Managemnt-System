const express = require('express');
const { body, param, query } = require('express-validator');
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validate = require('../middleware/validate');
const studentsController = require('../controllers/students.controller');

const router = express.Router();

router.use(auth);

router.get('/export', requireRole('admin', 'staff'), studentsController.exportStudents);

router.get(
  '/',
  [
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('year').optional().isInt({ min: 1, max: 4 }),
  ],
  validate,
  studentsController.listStudents
);

router.post(
  '/',
  requireRole('admin', 'staff'),
  [
    body('student_code').trim().notEmpty(),
    body('first_name').trim().notEmpty(),
    body('last_name').trim().notEmpty(),
    body('email').isEmail().normalizeEmail(),
    body('department').trim().notEmpty(),
    body('year').isInt({ min: 1, max: 4 }),
    body('date_of_birth').optional({ values: 'falsy' }).isISO8601(),
    body('phone').optional({ values: 'falsy' }).trim(),
  ],
  validate,
  studentsController.createStudent
);

router.get('/:id', [param('id').isUUID()], validate, studentsController.getStudent);

router.put(
  '/:id',
  requireRole('admin', 'staff'),
  [
    param('id').isUUID(),
    body('email').optional().isEmail().normalizeEmail(),
    body('year').optional().isInt({ min: 1, max: 4 }),
  ],
  validate,
  studentsController.updateStudent
);

router.delete(
  '/:id',
  requireRole('admin'),
  [param('id').isUUID()],
  validate,
  studentsController.deleteStudent
);

module.exports = router;