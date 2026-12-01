import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';


const generateToken = (userId, role = 'user') => {
  return jwt.sign({ id: userId, role }, env.JWT_SECRET, {
    expiresIn: '7d'
  });
};


export default generateToken;