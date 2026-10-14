const express = require('express');
const {
  getMyRegistrations, cancelRegistration, markAttendance,
} = require('../controllers/registrationController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.get('/me', authorize('student'), getMyRegistrations);
router.delete('/:id', authorize('student'), cancelRegistration);
router.patch('/:id/attendance', authorize('organizer', 'admin'), markAttendance);

module.exports = router;