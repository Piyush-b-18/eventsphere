const User = require('../models/User');
const generateToken = require('../utils/generateToken');

// Shape of the user data we send back.
// The password is never included in the response.
const userResponse = (user, token) => ({
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    year: user.year,
  },
});

// POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, department, year, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: 'Name, email and password are required',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: 'Password must be at least 8 characters',
      });
    }

    const exists = await User.findOne({
      email: email.toLowerCase(),
    });

    if (exists) {
      return res.status(409).json({
        message: 'An account with this email already exists',
      });
    }

    // Users can only register as student or organizer.
    // Nobody can register themselves as admin.
    const safeRole = role === 'organizer' ? 'organizer' : 'student';

    const user = await User.create({
      name,
      email,
      password,
      department,
      year,
      role: safeRole,
    });

    res.status(201).json(
      userResponse(user, generateToken(user._id))
    );
  } catch (error) {
    next(error);
  }
};

// POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email and password are required',
      });
    }

    // Password is hidden by default in the User model,
    // so we explicitly request it for login.
    const user = await User.findOne({
      email: email.toLowerCase(),
    }).select('+password');

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({
        message: 'Invalid email or password',
      });
    }

    res.json(
      userResponse(user, generateToken(user._id))
    );
  } catch (error) {
    next(error);
  }
};

// GET /api/auth/me
// This route will require a valid token.
exports.getMe = async (req, res) => {
  res.json({
    user: req.user,
  });
};