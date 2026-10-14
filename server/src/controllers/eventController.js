const Registration = require('../models/Registration')
const Event = require('../models/Event');
const { uploadPoster } = require('../services/uploadService');

// Stops special characters in search text from breaking the search
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Fields that nobody is allowed to set directly from the request
const PROTECTED_FIELDS = ['status', 'createdBy', 'seatsLeft', 'rejectionReason'];

// GET /api/events   (public: approved events only)
// Query: search, category, department, fee=free|paid, date=week|month, sort=upcoming|newest, page, limit
exports.getEvents = async (req, res, next) => {
  try {
    const { search, category, department, fee, date, sort, page, limit } = req.query;
    const filter = { status: 'approved' };

    if (search) {
      const regex = new RegExp(escapeRegex(search), 'i');
      filter.$or = [{ title: regex }, { description: regex }, { organizerClub: regex }];
    }
    if (category) filter.category = { $in: category.split(',') };
    if (department) filter.department = new RegExp(`^${escapeRegex(department)}$`, 'i');
    if (fee === 'free') filter.fee = 0;
    if (fee === 'paid') filter.fee = { $gt: 0 };

    if (date === 'week' || date === 'month') {
      const end = new Date();
      end.setDate(end.getDate() + (date === 'week' ? 7 : 30));
      filter.date = { $gte: new Date(), $lte: end };
    }

    const sortOptions = { upcoming: { date: 1 }, newest: { createdAt: -1 } };
    const pageNum = Math.max(parseInt(page) || 1, 1);
    const limitNum = Math.min(Math.max(parseInt(limit) || 9, 1), 50);

    const total = await Event.countDocuments(filter);
    const events = await Event.find(filter)
      .sort(sortOptions[sort] || sortOptions.upcoming)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.json({ events, page: pageNum, pages: Math.ceil(total / limitNum), total });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/mine   (organizer: all of my events in every status)
exports.getMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json({ events });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/:id   (public if approved; otherwise only the owner or an admin)
exports.getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('createdBy', 'name email');
    if (!event) return res.status(404).json({ message: 'Event not found' });

    if (event.status !== 'approved') {
      const canSee =
        req.user && (req.user.role === 'admin' || event.createdBy._id.equals(req.user._id));
      if (!canSee) return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ event });
  } catch (error) {
    next(error);
  }
};

// POST /api/events   (organizer or admin)
exports.createEvent = async (req, res, next) => {
  try {
    const data = { ...req.body };
    PROTECTED_FIELDS.forEach((field) => delete data[field]);

    if (req.file) data.posterUrl = await uploadPoster(req.file);

    const event = await Event.create({
      ...data,
      createdBy: req.user._id,
      // Admin events go live at once; organizer events wait for approval
      status: req.user.role === 'admin' ? 'approved' : 'pending',
    });

    res.status(201).json({ event });
  } catch (error) {
    next(error);
  }
};

// PUT /api/events/:id   (owner or admin)
exports.updateEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.createdBy.equals(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only edit your own events' });
    }

    const data = { ...req.body };
    PROTECTED_FIELDS.forEach((field) => delete data[field]);

    // If total seats change, keep the number already registered
    if (data.totalSeats !== undefined) {
      const registered = event.totalSeats - event.seatsLeft;
      if (Number(data.totalSeats) < registered) {
        return res.status(400).json({ message: `Seats cannot be below ${registered} (already registered)` });
      }
      event.seatsLeft = Number(data.totalSeats) - registered;
    }

    if (req.file) data.posterUrl = await uploadPoster(req.file);

    event.set(data);

    // An organizer fixing a rejected event sends it for approval again
    if (event.status === 'rejected' && req.user.role !== 'admin') {
      event.status = 'pending';
      event.rejectionReason = '';
    }

    await event.save();
    res.json({ event });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/events/:id   (owner or admin)
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });

    const isOwner = event.createdBy.equals(req.user._id);
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You can only delete your own events' });
    }

    await Registration.deleteMany({ event: event._id });
    await event.deleteOne();
    res.json({ message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};