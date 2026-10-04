// Handles URLs that don't exist
const notFound = (req, res) => {
  res.status(404).json({
    message: `Route not found: ${req.originalUrl}`,
  });
};

// Catches errors passed with next(error)
const errorHandler = (err, req, res, next) => {
  console.error(err.message);

  // Mongoose validation errors
  // Example: invalid role value
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      message: Object.values(err.errors)[0].message,
    });
  }

  res.status(err.statusCode || 500).json({
    message: err.message || 'Server error',
  });
};

module.exports = {
  notFound,
  errorHandler,
};