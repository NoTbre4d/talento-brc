const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;

  if (statusCode === 500) {
    console.error('Internal Server Error:', err);
  }

  res.status(statusCode).json({
    message: err.message || 'Error interno del servidor',
  });
};

module.exports = errorHandler;

