import jwt from 'jsonwebtoken';

const requireAdmin = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (!authorization?.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Admin authorization token is required.' });
  }

  try {
    req.admin = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ success: false, message: 'Admin authorization token is invalid or expired.' });
  }
};

export default requireAdmin;
