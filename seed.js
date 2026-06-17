const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/user');
const Event = require('./models/event');

dotenv.config();

const seed = async () => {
  await connectDB();

  await User.deleteMany();
  await Event.deleteMany();

  const organizerPassword = await bcrypt.hash('organizer123', 10);
  const userPassword = await bcrypt.hash('attendee123', 10);

  const organizer = await User.create({
    name: 'Event Organizer',
    email: 'organizer@example.com',
    password: organizerPassword,
    role: 'organizer',
  });

  await User.create({
    name: 'Attendee User',
    email: 'attendee@example.com',
    password: userPassword,
    role: 'user',
  });

  await Event.create([
    {
      title: 'Tech Meetup',
      description: 'A meetup for developers to network and learn new tools.',
      location: 'Downtown Conference Center',
      date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      capacity: 120,
      organizer: organizer._id,
    },
    {
      title: 'Startup Pitch Night',
      description: 'Founders pitch to investors and peers in a relaxed setting.',
      location: 'City Hall Auditorium',
      date: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      capacity: 80,
      organizer: organizer._id,
    },
  ]);

  console.log('Seed data inserted.');
  process.exit(0);
};

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
