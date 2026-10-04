
const jwt = require('jsonwebtoken');

// Creates a token containing the user's ID that expires in 7 days.
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

module.exports = generateToken;