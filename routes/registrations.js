const express = require('express');
const auth = require('../middleware/auth');
const Event = require('../models/event');
const Registration = require('../models/registration');

const router = express.Router();

router.post('/', auth, async (req, res, next) => {
  try {
    const { eventId, notes } = req.body;
    if (!eventId) {
      return res.status(400).json({ message: 'Event ID is required' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const existing = await Registration.findOne({ user: req.user._id, event: event._id, status: 'registered' });
    if (existing) {
      return res.status(409).json({ message: 'You are already registered for this event' });
    }

    const registration = await Registration.create({
      user: req.user._id,
      event: event._id,
      notes,
    });

    res.status(201).json(registration);
  } catch (error) {
    next(error);
  }
});

router.get('/', auth, async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate('event')
      .sort({ createdAt: -1 });
    res.json(registrations);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', auth, async (req, res, next) => {
  try {
    const registration = await Registration.findOne({ _id: req.params.id, user: req.user._id });
    if (!registration) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    registration.status = 'cancelled';
    await registration.save();

    res.json({ message: 'Registration cancelled', registration });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
