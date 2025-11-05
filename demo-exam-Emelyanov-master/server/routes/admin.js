const express = require('express');
const { Application, User } = require('../models');
const router = express.Router();

const adminAuth = (req, res, next) => {
  const token = req.header('Authorization')?.replace('Bearer ', '');
  
  if (!token) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  try {
    const decoded = JSON.parse(Buffer.from(token.split('.')[1], 'base64').toString());
    
    if (decoded.login === 'avto2024') {
      req.user = { id: 0, login: 'avto2024' };
      return next();
    }
    
    return res.status(403).json({ error: 'Доступ запрещен' });
  } catch (error) {
    return res.status(401).json({ error: 'Неверный токен' });
  }
};

router.get('/applications', adminAuth, async (req, res) => {
  try {
    const applications = await Application.findAll({
      include: [{
        model: User,
        attributes: ['id', 'login', 'fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(applications);
  } catch (error) {
    console.error('Admin applications error:', error);
    res.status(500).json({ error: 'Ошибка сервера' });
  }
});

router.patch('/applications/:id/status', adminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'approved', 'completed', 'rejected'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Неверный статус' });
    }

    const application = await Application.findByPk(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Заявка не найдена' });
    }

    application.status = status;
    await application.save();

    res.json(application);
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ error: 'Ошибка обновления статуса' });
  }
});

module.exports = router;