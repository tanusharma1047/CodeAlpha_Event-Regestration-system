const express = require('express');
const auth = require('../middleware/auth');
const Event = require('../models/event');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const events = await Event.find().sort({ date: 1 });
    res.json(events);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    res.json(event);
  } catch (error) {
    next(error);
  }
});

router.post('/', auth, async (req, res, next) => {
  try {
    const { title, description, location, date, capacity } = req.body;
    if (!title || !description || !location || !date) {
      return res.status(400).json({ message: 'Title, description, location, and date are required' });
    }

    if (req.user.role !== 'organizer') {
      return res.status(403).json({ message: 'Only organizers may create events' });
    }

    const event = await Event.create({
      title,
      description,
      location,
      date,
      capacity: capacity || 100,
      organizer: req.user._id,
    });

    res.status(201).json(event);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
