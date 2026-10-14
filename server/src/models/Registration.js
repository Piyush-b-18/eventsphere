const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ticketCode: { type: String, required: true, unique: true }, // shown as a QR code
    teamName: { type: String, default: '' },
    teamMembers: [{ _id: false, name: String, email: String }],
    attended: { type: Boolean, default: false },
    attendedAt: { type: Date },
  },
  { timestamps: true }
);

// A student can register for an event only once
registrationSchema.index({ event: 1, user: 1 }, { unique: true });

module.exports = mongoose.model('Registration', registrationSchema);