const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { env } = require('../config/env');
const { connectDatabase, disconnectDatabase } = require('../config/db');

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@velora.lk').trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD || 'VeloraAdmin123!';
  const name = (process.env.SEED_ADMIN_NAME || 'VELORA Administrator').trim();

  await connectDatabase();

  const existing = await User.findOne({ email });
  if (existing) {
    existing.role = 'admin';
    existing.isActive = true;
    await existing.save();
    console.log(`Updated existing admin user: ${email}`);
  } else {
    const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
    await User.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
      sessionVersion: 0,
    });
    console.log(`Created admin user: ${email}`);
  }

  await disconnectDatabase();
}

seedAdmin().catch(async (err) => {
  console.error('Admin seed failed:', err);
  await disconnectDatabase();
  process.exit(1);
});
