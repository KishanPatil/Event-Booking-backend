const User = require('../models/userModel');

exports.seedUsers = async () => {
  await User.deleteMany();
  const users = [
    { name: "Kishan Patil", email: "kishan@example.com", role: "manager" },
    { name: "Amit Patil", email: "amit@example.com", role: "user" },
  { name: "Ravi More", email: "ravi@company.com", role: "user" },
  ];
  await User.insertMany(users);
  console.log("✅ Users seeded successfully!");
};
