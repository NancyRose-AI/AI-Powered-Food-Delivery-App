const jwt = require('jsonwebtoken');
const User = require('../models/User');

const authenticateSocket = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      socket.user = null;
      return next();
    }

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('-passwordHash');
    if (!user || user.status !== 'active') {
      return next(new Error('Unauthorized'));
    }

    socket.user = {
      id: user.id,
      name: user.name,
      email: user.email,
      roles: user.roles
    };
    return next();
  } catch {
    socket.user = null;
    return next();
  }
};

module.exports = { authenticateSocket };
