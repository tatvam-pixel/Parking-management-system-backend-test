import requireAuth from './requireAuth.js';

const requireAdmin = (req, res, next) => requireAuth(req, res, () => {
  if (req.auth.role !== 'admin') return res.status(403).json({ success: false, message: 'Admin access is required.' });
  next();
});

export default requireAdmin;
