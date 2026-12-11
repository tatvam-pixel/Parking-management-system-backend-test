import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const createToken = (user) => jwt.sign({ sub: user._id.toString(), role: 'user' }, process.env.JWT_SECRET, { expiresIn: '2h' });
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (typeof name !== 'string' || !name.trim()) return res.status(400).json({ success: false, message: 'Name is required.' });
    if (!emailPattern.test(normalizedEmail)) return res.status(400).json({ success: false, message: 'A valid email is required.' });
    if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ success: false, message: 'Password must be at least 8 characters.' });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name: name.trim(), email: normalizedEmail, passwordHash });
    res.status(201).json({ success: true, data: { token: createToken(user), user: publicUser(user) } });
  } catch (error) { next(error); }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const user = await User.findOne({ email: normalizedEmail });
    const passwordMatches = user && typeof password === 'string' ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!passwordMatches) return res.status(401).json({ success: false, message: 'Invalid email or password' });

    res.json({ success: true, data: { token: createToken(user), user: publicUser(user) } });
  } catch (error) { next(error); }
};

const getCurrentUser = async (req, res, next) => {
  try {
    if (req.auth.role === 'admin') return res.json({ success: true, data: { role: 'admin' } });
    const user = await User.findById(req.auth.id).select('-passwordHash');
    if (!user) return res.status(401).json({ success: false, message: 'Authorization token is invalid.' });
    res.json({ success: true, data: { user: publicUser(user) } });
  } catch (error) { next(error); }
};

export { register, login, getCurrentUser };
