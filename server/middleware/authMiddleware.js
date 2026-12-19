import jwt from 'jsonwebtoken';

export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Not authorized, no token provided',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        message: 'Not authorized, no token provided',
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        message: 'Not authorized, token is invalid or expired',
      });
    }

    if (!decoded.sub) {
      return res.status(401).json({
        message: 'Not authorized, token subject is missing',
      });
    }

    req.user = { id: decoded.sub };
    next();
  } catch (error) {
    return res.status(500).json({
      message: 'Server error during authentication',
    });
  }
};