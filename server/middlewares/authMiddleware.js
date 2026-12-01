import jwt from 'jsonwebtoken';
import AppError from './appError.js';
import { env } from '../config/env.js';


export const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;


  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('לא סופק טוקן אימות, הגישה נדחתה', 401);
  }


  const token = authHeader.split(' ')[1];


  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    req.user = {
      id: decoded.id,
      role: decoded.role
    };
    next();
  } catch (error) {
    throw new AppError('טוקן לא תקין או שפג תוקפו', 401);
  }
};