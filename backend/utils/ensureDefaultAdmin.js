import User from '../models/User.js';

/**
 * Ensures the permanent Default Admin account always exists with the exact
 * configured credentials (admin@traceback.org / Admin@1234) and cleans up
 * any legacy demo accounts (Alex Rivera, Priya Sharma, Elena Rostova).
 */
export const ensureDefaultAdmin = async () => {
  const email = (process.env.DEFAULT_ADMIN_EMAIL || 'admin@traceback.org').trim().toLowerCase();
  const password = process.env.DEFAULT_ADMIN_PASSWORD || 'Admin@1234';
  const name = process.env.DEFAULT_ADMIN_NAME || 'TraceBack Admin';

  // Remove leftover legacy demo users if they exist in MongoDB
  await User.deleteMany({
    email: { $in: ['alex@example.com', 'priya@example.com', 'mod@traceback.org'] }
  });

  const existing = await User.findOne({ email });
  if (!existing) {
    await User.create({
      name,
      email,
      password,
      role: 'admin',
      itemsReturnedCount: 0
    });
    console.log(`Default Admin initialized: ${email}`);
  } else {
    let changed = false;
    if (existing.role !== 'admin') {
      existing.role = 'admin';
      changed = true;
    }
    if (existing.isSuspended) {
      existing.isSuspended = false;
      changed = true;
    }
    if (existing.name === 'Elena Rostova' || existing.name === 'Elena Rostova (Admin)') {
      existing.name = name;
      changed = true;
    }
    const passwordMatches = await existing.matchPassword(password);
    if (!passwordMatches) {
      existing.password = password; // pre-save hook will hash it
      changed = true;
    }
    if (changed) {
      await existing.save();
      console.log(`Default Admin credentials synced: ${email}`);
    }
  }
};
