import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const existing = await User.findOne({ role: 'admin' });
  if (existing) {
    console.log('Admin already exists:', existing.email);
    process.exit(0);
  }

  const admin = await User.create({
    username: 'admin',
    email: 'admin@dsa-tracker.com',
    password: 'Admin@123',
    role: 'admin',
    isVerified: true,
  });

  console.log('Admin created:', admin.email);
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
