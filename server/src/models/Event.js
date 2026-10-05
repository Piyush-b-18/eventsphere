const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: 120 },
    description: { type: String, required: [true, 'Description is required'] },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: ['Technical', 'Cultural', 'Sports', 'Academic', 'Workshop'],
        message: 'Category must be Technical, Cultural, Sports, Academic or Workshop',
      },
    },
    date: { type: Date, required: [true, 'Date is required'] },
    time: { type: String, required: [true, 'Time is required'] }, // e.g. "09:00 AM"
    venue: { type: String, required: [true, 'Venue is required'], trim: true },
    organizerClub: { type: String, trim: true },
    department: { type: String, trim: true, default: 'All' },

    totalSeats: { type: Number, required: [true, 'Total seats is required'], min: [1, 'Seats must be at least 1'] },
    seatsLeft: { type: Number, min: 0 },
    fee: { type: Number, default: 0, min: 0 }, // 0 means free
    registrationDeadline: { type: Date },

    rules: { type: String, default: '' },
    prizes: { type: String, default: '' },

    teamAllowed: { type: Boolean, default: false },
    minTeamSize: { type: Number, default: 1 },
    maxTeamSize: { type: Number, default: 1 },

    posterUrl: { type: String, default: '' },

    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
    rejectionReason: { type: String, default: '' },

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

// For a new event, seats left = total seats
eventSchema.pre('validate', function () {
  if (this.isNew && this.seatsLeft === undefined) {
    this.seatsLeft = this.totalSeats;
  }
});

module.exports = mongoose.model('Event', eventSchema);