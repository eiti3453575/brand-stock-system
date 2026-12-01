import AppError from './appError.js';

export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      throw new AppError('אין לך הרשאה לבצע פעולה זו', 403);
    }
    next();
  };
};