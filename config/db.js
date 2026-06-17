const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  let uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/event-registration';

  try {
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log(`MongoDB connected to ${uri}`);
  } catch (error) {
    console.warn('MongoDB connection failed:', error.message);
    console.warn('Falling back to in-memory MongoDB for local development.');

    const mongoServer = await MongoMemoryServer.create();
    uri = mongoServer.getUri();

    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });

    console.log('Connected to in-memory MongoDB');
  }
};

module.exports = connectDB;
