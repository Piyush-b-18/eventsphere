const express = require('express');
const {
  getEvents, getMyEvents, getEventById, createEvent, updateEvent, deleteEvent,
} = require('../controllers/eventController');
const { registerForEvent, getParticipants, checkIn } = require('../controllers/registrationController');
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getEvents);

// "/mine" must stay ABOVE "/:id", otherwise "mine" is read as an id
router.get('/mine', protect, authorize('organizer', 'admin'), getMyEvents);

router.get('/:id', optionalAuth, getEventById);

router.post('/', protect, authorize('organizer', 'admin'), upload.single('poster'), createEvent);
router.put('/:id', protect, authorize('organizer', 'admin'), upload.single('poster'), updateEvent);
router.delete('/:id', protect, authorize('organizer', 'admin'), deleteEvent);

// Registration
router.post('/:id/register', protect, authorize('student'), registerForEvent);
router.get('/:id/participants', protect, authorize('organizer', 'admin'), getParticipants);
router.post('/:id/checkin', protect, authorize('organizer', 'admin'), checkIn);

module.exports = router;