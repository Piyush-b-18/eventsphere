// Allows only the listed roles.
// Example:
// authorize('admin')
// authorize('organizer', 'admin')

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Access denied. ${req.user.role} cannot do this.`,
      });
    }

    next();
  };
};

module.exports = { authorize };