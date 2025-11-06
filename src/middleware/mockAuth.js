// src/middleware/mockAuth.js
module.exports = (req, res, next) => {
    // Prefer explicit headers for demo/testing
    // Set 'x-user-id' and 'x-user-role' in requests for different users/roles
    const id = req.header('x-user-id') || 'user_demo';
    const role = req.header('x-user-role') || 'user';
    req.user = { id, role };
    next();
  };
  