const mongoose = require('mongoose');
const dotenv = require('dotenv');
const { seedEvents } = require('./src/seeders/eventSeeder');
const { seedUsers } = require('./src/seeders/userSeeder');

dotenv.config();

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB connected");
    await seedUsers();
    await seedEvents();
    console.log("🎉 All seeders completed!");
    process.exit();
  })
  .catch(err => console.error("❌ Seeding failed:", err));
