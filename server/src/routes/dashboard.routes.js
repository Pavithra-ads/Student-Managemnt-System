const express = require('express');
const auth = require('../middleware/auth');
const dashboardController = require('../controllers/dashboard.controller');

const router = express.Router();

router.use(auth);
router.get('/', dashboardController.getStats);

module.exports = router;