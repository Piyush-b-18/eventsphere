const Event = require('../models/Event');

// GET /api/admin/events/pending
exports.getPendingEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ status: 'pending' })
      .sort({ createdAt: 1 })
      .populate('createdBy', 'name email');
    res.json({ events });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/events/:id/approve
exports.approveEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    event.status = 'approved';
    event.rejectionReason = '';
    await event.save();
    res.json({ event });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/admin/events/:id/reject   body: { "reason": "..." }
exports.rejectEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    event.status = 'rejected';
    event.rejectionReason = req.body.reason || 'No reason given';
    await event.save();
    res.json({ event });
  } catch (error) {
    next(error);
  }
};