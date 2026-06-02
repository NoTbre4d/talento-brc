const authorize = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'No autorizado' });
  }

  if (roles.length === 0 || roles.includes(req.user.rol)) {
    return next();
  }

  return res.status(403).json({ message: 'No tienes permisos para esta acción' });
};

module.exports = authorize;
