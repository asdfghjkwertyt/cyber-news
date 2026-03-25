const authService = require('../services/authService');

exports.login = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }

  try {
    const user = await authService.findByUsername(username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await authService.verifyPassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = authService.createToken({ id: user._id, username: user.username, role: user.role });
    const refreshToken = await authService.createRefreshToken(user);
    res.json({ token, expiresIn: process.env.JWT_EXPIRES_IN || '1h', refreshToken: refreshToken.token });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed' });
  }
};

exports.createAdmin = async (req, res) => {
  if (!process.env.ADMIN_SETUP_PASS || req.body.adminSetupPass !== process.env.ADMIN_SETUP_PASS) {
    return res.status(403).json({ error: 'Invalid setup passphrase' });
  }

  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'username and password are required' });
  }

  try {
    const existing = await authService.findByUsername(username);
    if (existing) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const user = await authService.createAdminUser(username, password);
    res.status(201).json({ id: user._id, username: user.username, role: user.role });
  } catch (err) {
    console.error('Create admin error:', err);
    res.status(500).json({ error: 'User creation failed' });
  }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken is required' });
    }

    const existing = await authService.verifyRefreshToken(refreshToken);
    const user = await authService.findByUsername((await authService.findById(existing.userId)).username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid refresh token user' });
    }

    const token = authService.createToken({ id: user._id, username: user.username, role: user.role });
    res.json({ token, expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
  } catch (err) {
    console.error('Refresh token error:', err);
    res.status(401).json({ error: err.message || 'Invalid refresh token' });
  }
};

exports.logout = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'refreshToken is required' });
    }

    await authService.revokeRefreshToken(refreshToken);
    res.json({ message: 'Logged out' });
  } catch (err) {
    console.error('Logout error:', err);
    res.status(500).json({ error: 'Logout failed' });
  }
};
