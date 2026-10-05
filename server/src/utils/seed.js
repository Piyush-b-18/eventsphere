require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');

const inDays = (n) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setHours(0, 0, 0, 0);
  return d;
};

const base = [
  { title: 'CodeSphere Hackathon', category: 'Technical', club: 'Coding Club', dept: 'AI and Data Science', days: 8, time: '09:00 AM', venue: 'Seminar Hall', seats: 100, fee: 0, team: [2, 4], prizes: '1st Rs. 10,000, 2nd Rs. 5,000' },
  { title: 'Intro to Generative AI Workshop', category: 'Workshop', club: 'AI Club', dept: 'AI and Data Science', days: 10, time: '10:30 AM', venue: 'Lab 3', seats: 60, fee: 100, team: [1, 1], prizes: 'Participation certificate' },
  { title: 'Tarang Annual Fest', category: 'Cultural', club: 'Cultural Committee', dept: 'All', days: 20, time: '05:00 PM', venue: 'Main Ground', seats: 500, fee: 0, team: [1, 1], prizes: 'Trophies and cash prizes' },
  { title: 'Inter-Department Football', category: 'Sports', club: 'Sports Council', dept: 'All', days: 14, time: '08:00 AM', venue: 'Sports Complex', seats: 112, fee: 50, team: [7, 11], prizes: 'Winner trophy' },
  { title: 'Paper Presentation Contest', category: 'Academic', club: 'IEEE Student Branch', dept: 'Computer Engineering', days: 12, time: '11:00 AM', venue: 'Room 204', seats: 80, fee: 0, team: [1, 2], prizes: 'Certificates and cash prize' },
  { title: 'Competitive Coding Contest', category: 'Technical', club: 'Coding Club', dept: 'All', days: 5, time: '02:00 PM', venue: 'Computer Lab 1', seats: 70, fee: 0, team: [1, 1], prizes: 'Gift vouchers' },
  { title: 'Classical Dance Night', category: 'Cultural', club: 'Cultural Committee', dept: 'All', days: 18, time: '06:30 PM', venue: 'Auditorium', seats: 300, fee: 30, team: [1, 5], prizes: 'Certificates' },
  { title: 'Web Development Bootcamp', category: 'Workshop', club: 'Developers Club', dept: 'Information Technology', days: 16, time: '09:30 AM', venue: 'Lab 5', seats: 50, fee: 150, team: [1, 1], prizes: 'Completion certificate' },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    console.log('No admin user found. Make one first (Day 2, Test 7).');
    process.exit(1);
  }

  // Remove old copies of these sample events only
  await Event.deleteMany({ title: { $in: base.map((e) => e.title) } });

  const events = base.map((e) => ({
    title: e.title,
    description: `${e.title} organised by ${e.club}. Open to students of all years. Bring your college ID.`,
    category: e.category,
    date: inDays(e.days),
    time: e.time,
    venue: e.venue,
    organizerClub: e.club,
    department: e.dept,
    totalSeats: e.seats,
    seatsLeft: e.seats,
    fee: e.fee,
    registrationDeadline: inDays(e.days - 2),
    rules: 'Follow the college code of conduct. Carry your college ID card.',
    prizes: e.prizes,
    teamAllowed: e.team[1] > 1,
    minTeamSize: e.team[0],
    maxTeamSize: e.team[1],
    posterUrl: '',
    status: 'approved',
    createdBy: admin._id,
  }));

  await Event.insertMany(events);
  console.log(`Added ${events.length} sample events`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err.message);
  process.exit(1);
});