const express = require('express');
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const { generateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', [
  body('login').isLength({ min: 1 }).withMessage('Логин обязателен'),
  body('password').isLength({ min: 6 }).withMessage('Пароль должен быть минимум 6 символов'),
  body('fullName').matches(/^[А-Яа-яЁё\s]+$/).withMessage('ФИО должно содержать только кириллицу и пробелы'),
  body('phone').matches(/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/).withMessage('Телефон должен быть в формате +7(XXX)-XXX-XX-XX'),
  body('email').isEmail().withMessage('Некорректный email')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { login, password, fullName, phone, email } = req.body;

    const existingUser = await User.findOne({ where: { login } });
    if (existingUser) {
      return res.status(400).json({ error: 'Пользователь с таким логином уже существует' });
    }

    const user = await User.create({
      login,
      password,
      fullName,
      phone,
      email
    });

    const token = generateToken(user.id);

    res.status(201).json({
      message: 'Пользователь успешно зарегистрирован',
      token,
      user: {
        id: user.id,
        login: user.login,
        fullName: user.fullName
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.post('/login', [
  body('login').notEmpty(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { login, password } = req.body;

    if (login === 'avto2024' && password === 'poehali') {
      console.log('Admin login successful');

      const token = generateToken(0, 'avto2024');

      return res.json({
        message: 'Авторизация успешна (администратор)',
        token,
        user: {
          id: 0,
          login: 'avto2024',
          fullName: 'Administrator'
        },
        isAdmin: true
      });
    }

    const user = await User.findOne({ where: { login } });
    if (!user) {
      return res.status(400).json({ error: 'Неверный логин или пароль' });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Неверный логин или пароль' });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Авторизация успешна',
      token,
      user: {
        id: user.id,
        login: user.login,
        fullName: user.fullName
      },
      isAdmin: false
    });
  } catch (error) {
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

module.exports = router;