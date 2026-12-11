import jwt from 'jsonwebtoken';

const requireAuth = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Authorization token is required.' });
  }

  try {
    const payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    req.auth = { id: payload.sub, role: payload.role };
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Authorization token is invalid or expired.' });
  }
};

export default requireAuth;
