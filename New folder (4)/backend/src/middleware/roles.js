const permit = (...allowedRoles) => (req, res, next) => {
  const { roles = [] } = req.user || {};
  const matched = roles.some((role) => allowedRoles.includes(role));
  if (!matched) {
    return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
  }
  next();
};

module.exports = permit;
