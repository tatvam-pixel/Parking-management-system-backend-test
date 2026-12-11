import jwt from 'jsonwebtoken';

const optionalAuth = (req, res, next) => {
  const authorization = req.headers.authorization;

  if (authorization?.startsWith('Bearer ')) {
    try {
      const payload = jwt.verify(authorization.slice(7), process.env.JWT_SECRET);
      req.auth = { id: payload.sub, role: payload.role };
    } catch (error) {
      // Public requests continue even when a stale token is present.
    }
  }

  next();
};

export default optionalAuth;
