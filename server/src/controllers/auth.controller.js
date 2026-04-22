const authService = require('../services/auth.service');

exports.signup = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const user = await authService.signup(email, password);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};

exports.signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    const user = await authService.signin(email, password);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
};
