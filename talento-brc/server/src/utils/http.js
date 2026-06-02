const AppError = require('./AppError');

const notFound = (req, res, next) => {
  next(new AppError(`Ruta no encontrada: ${req.originalUrl}`, 404));
};

module.exports = {
  notFound,
};
