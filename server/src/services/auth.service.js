const bcrypt = require('bcryptjs');
const userRepository = require('../repositories/user.repository');

class AuthService {
  async signup(email, password) {
    const existing = await userRepository.findByEmail(email);
    if (existing) {
      const err = new Error('Email already registered');
      err.status = 409;
      throw err;
    }
    const passwordHash = await bcrypt.hash(password, 10);
    return userRepository.create(email, passwordHash);
  }

  async signin(email, password) {
    const user = await userRepository.findByEmail(email);
    if (!user) {
      const err = new Error('Invalid email or password');
      err.status = 401;
      throw err;
    }
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      const err = new Error('Invalid email or password');
      err.status = 401;
      throw err;
    }
    return { id: user.id, email: user.email };
  }
}

module.exports = new AuthService();
