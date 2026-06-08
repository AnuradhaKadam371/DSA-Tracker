import dns from 'dns';
import mongoose from 'mongoose';

// Prefer IPv4 — fixes querySrv ECONNREFUSED on some Windows networks
dns.setDefaultResultOrder('ipv4first');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 15000,
      family: 4,
    });
    console.log(`MongoDB connected: ${conn.connection.host} (${conn.connection.name})`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    console.error('Check MONGO_URI, Atlas IP whitelist, and network/DNS settings.');
    process.exit(1);
  }
};

export default connectDB;
