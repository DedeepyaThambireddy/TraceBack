import 'dotenv/config';
import User from './models/User.js';
import Item from './models/Item.js';
import Claim from './models/Claim.js';
import Notification from './models/Notification.js';
import { connectDB } from './config/db.js';
import { ensureDefaultAdmin } from './utils/ensureDefaultAdmin.js';

const resetDatabase = async () => {
  await connectDB();

  await User.deleteMany({});
  await Item.deleteMany({});
  await Claim.deleteMany({});
  await Notification.deleteMany({});

  await ensureDefaultAdmin();

  console.log('Database reset complete. Permanent Default Admin is ready.');
  process.exit(0);
};

resetDatabase();
