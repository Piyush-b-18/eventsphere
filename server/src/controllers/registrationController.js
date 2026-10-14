const crypto = require('crypto');
const Event = require('../models/Event');
const Registration = require('../models/Registration');

const DAY = 24 * 60 * 60 * 1000;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const makeTicketCode = () => 'ES-' + crypto.randomBytes(5).toString('hex').toUpperCase();

// True when the deadline day or the event day is over
const registrationClosed = (event) => {
  const now = Date.now();
  if (event.registrationDeadline && new Date(event.registrationDeadline).getTime() + DAY < now) return true;
  return new Date(event.date).getTime() + DAY < now;
};

// Only the event's owner or an admin can manage its participants
const canManage = (event, user) => user.role === 'admin' || event.createdBy.equals(user._id);

// POST /api/events/:id/register   (student)
exports.registerForEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event || event.status !== 'approved') {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (registrationClosed(event)) {
      return res.status(400).json({ message: 'Registration for this event is closed' });
    }

    const already = await Registration.findOne({ event: event._id, user: req.user._id });
    if (already) {
      return res.status(409).json({ message: 'You are already registered for this event' });
    }

    // Team details (only for team events)
    let teamName = '';
    let teamMembers = [];
    if (event.teamAllowed) {
      teamName = (req.body.teamName || '').trim();
      if (!teamName) return res.status(400).json({ message: 'Team name is required' });

      const raw = Array.isArray(req.body.teamMembers) ? req.body.teamMembers : [];
      teamMembers = raw.map((m) => ({
        name: (m.name || '').trim(),
        email: (m.email || '').trim().toLowerCase(),
      }));

      for (const m of teamMembers) {
        if (!m.name || !emailRegex.test(m.email)) {
          return res.status(400).json({ message: 'Every team member needs a name and a valid email' });
        }
      }
      const emails = teamMembers.map((m) => m.email);
      if (new Set(emails).size !== emails.length || emails.includes(req.user.email)) {
        return res.status(400).json({ message: 'Team member emails must be different from each other and from yours' });
      }

      const size = teamMembers.length + 1; // members + the person registering
      if (size < event.minTeamSize || size > event.maxTeamSize) {
        return res.status(400).json({
          message: `Team size must be between ${event.minTeamSize} and ${event.maxTeamSize} (including you)`,
        });
      }
    }

    // Reserve a seat in one step, so two people cannot take the last seat
    const reserved = await Event.findOneAndUpdate(
      { _id: event._id, seatsLeft: { $gt: 0 } },
      { $inc: { seatsLeft: -1 } },
      { new: true }
    );
    if (!reserved) return res.status(400).json({ message: 'Sorry, this event is sold out' });

    try {
      const registration = await Registration.create({
        event: event._id,
        user: req.user._id,
        ticketCode: makeTicketCode(),
        teamName,
        teamMembers,
      });
      res.status(201).json({ registration, seatsLeft: reserved.seatsLeft });
    } catch (err) {
      await Event.updateOne({ _id: event._id }, { $inc: { seatsLeft: 1 } }); // give the seat back
      if (err.code === 11000) {
        return res.status(409).json({ message: 'You are already registered for this event' });
      }
      throw err;
    }
  } catch (error) {
    next(error);
  }
};

// GET /api/registrations/me   (student)
exports.getMyRegistrations = async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event')
      .sort({ createdAt: -1 });
    res.json({ registrations: registrations.filter((r) => r.event) });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/registrations/:id   (the student who registered)
exports.cancelRegistration = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('event');
    if (!registration) return res.status(404).json({ message: 'Registration not found' });
    if (!registration.user.equals(req.user._id)) {
      return res.status(403).json({ message: 'You can only cancel your own registration' });
    }
    if (registration.attended) {
      return res.status(400).json({ message: 'You are already checked in, so this cannot be cancelled' });
    }
    if (registration.event && new Date(registration.event.date).getTime() + DAY < Date.now()) {
      return res.status(400).json({ message: 'This event is over' });
    }

    await registration.deleteOne();
    if (registration.event) {
      await Event.updateOne({ _id: registration.event._id }, { $inc: { seatsLeft: 1 } });
    }
    res.json({ message: 'Registration cancelled' });
  } catch (error) {
    next(error);
  }
};

// GET /api/events/:id/participants   (owner or admin)
exports.getParticipants = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (!canManage(event, req.user)) {
      return res.status(403).json({ message: 'You can only view participants of your own events' });
    }

    const registrations = await Registration.find({ event: event._id })
      .populate('user', 'name email department year')
      .sort({ createdAt: 1 });

    res.json({
      event: {
        _id: event._id,
        title: event.title,
        date: event.date,
        time: event.time,
        venue: event.venue,
        totalSeats: event.totalSeats,
        seatsLeft: event.seatsLeft,
        teamAllowed: event.teamAllowed,
      },
      registrations,
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/registrations/:id/attendance   body: { attended: true | false }
exports.markAttendance = async (req, res, next) => {
  try {
    const registration = await Registration.findById(req.params.id).populate('event');
    if (!registration || !registration.event) {
      return res.status(404).json({ message: 'Registration not found' });
    }
    if (!canManage(registration.event, req.user)) {
      return res.status(403).json({ message: 'You can only manage your own events' });
    }

    registration.attended = !!req.body.attended;
    registration.attendedAt = registration.attended ? new Date() : undefined;
    await registration.save();
    res.json({ registration });
  } catch (error) {
    next(error);
  }
};

// POST /api/events/:id/checkin   body: { ticketCode }
exports.checkIn = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (!canManage(event, req.user)) {
      return res.status(403).json({ message: 'You can only manage your own events' });
    }

    const code = (req.body.ticketCode || '').trim().toUpperCase();
    const registration = await Registration.findOne({ event: event._id, ticketCode: code }).populate(
      'user',
      'name email'
    );
    if (!registration) {
      return res.status(404).json({ message: 'No ticket with this code for this event' });
    }
    if (registration.attended) {
      return res.status(409).json({ message: `${registration.user.name} is already checked in` });
    }

    registration.attended = true;
    registration.attendedAt = new Date();
    await registration.save();
    res.json({ registration });
  } catch (error) {
    next(error);
  }
};