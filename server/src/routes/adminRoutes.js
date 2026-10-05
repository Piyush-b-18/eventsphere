const express = require('express');
const { getPendingEvents, approveEvent, rejectEvent } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Every route in this file is admin only
router.use(protect, authorize('admin'));

router.get('/events/pending', getPendingEvents);
router.patch('/events/:id/approve', approveEvent);
router.patch('/events/:id/reject', rejectEvent);

module.exports = router;