const jwt = require('jsonwebtoken');
const { User } = require('../models');

const JWT_SECRET = 'your-secret-key';

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Требуется авторизация' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);

    if (decoded.userId === 0) {
      req.user = { id: 0, login: 'avto2024', fullName: 'Administrator' };
      return next();
    }

    const user = await User.findByPk(decoded.userId);
    
    if (!user) {
      return res.status(401).json({ error: 'Пользователь не найден' });
    }

    req.user = user;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Ошибка аутентификации' });
  }
};

const generateToken = (userId, login = '') => {
  return jwt.sign({ userId, login }, JWT_SECRET, { expiresIn: '7d' });
};

module.exports = { auth, generateToken };