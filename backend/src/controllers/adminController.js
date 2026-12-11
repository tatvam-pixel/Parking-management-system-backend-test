import { timingSafeEqual } from 'crypto';
import jwt from 'jsonwebtoken';

const passwordsMatch = (providedPassword, adminPassword) => {
  const providedBuffer = Buffer.from(providedPassword);
  const adminBuffer = Buffer.from(adminPassword);

  if (providedBuffer.length !== adminBuffer.length) return false;

  return timingSafeEqual(providedBuffer, adminBuffer);
};

const login = (req, res) => {
  const { password } = req.body;

  if (typeof password !== 'string' || !password) {
    return res.status(400).json({ success: false, message: 'Password is required.' });
  }

  if (!passwordsMatch(password, process.env.ADMIN_PASSWORD)) {
    return res.status(401).json({ success: false, message: 'Incorrect admin password.' });
  }

  const token = jwt.sign({ sub: 'admin', role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ success: true, data: { token } });
};

const getCurrentAdmin = (req, res) => {
  res.json({ success: true, data: { role: 'admin' } });
};

export { login, getCurrentAdmin };
