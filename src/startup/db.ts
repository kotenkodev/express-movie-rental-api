import dns from 'node:dns/promises';
const mongoose = require('mongoose');

dns.setServers(['1.1.1.1']);

const clientOptions = {
  serverApi: { version: '1', strict: true, deprecationErrors: true },
};

function connectDB() {
  const uri = process.env.DB_CONNECTION_STRING;

  if (!uri) {
    console.error(
      'MongoDB connection string not found. Set DB_CONNECTION_STRING in .env.',
    );
    return;
  }

  if (
    mongoose.connection.readyState === 1 ||
    mongoose.connection.readyState === 2
  ) {
    return;
  }

  mongoose.connect(uri, clientOptions).then(() => {
    console.log('Connected to MongoDB!');
  });
}

export default connectDB;
