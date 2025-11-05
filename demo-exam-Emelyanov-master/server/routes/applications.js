const express = require('express');
const { body, validationResult } = require('express-validator');
const { Application, User, cars } = require('../models');
const { auth } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, [
  body('address').notEmpty(),
  body('contactPhone').matches(/^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/),
  body('desiredDate').isISO8601(),
  body('licenseSeries').notEmpty(),
  body('licenseNumber').notEmpty(),
  body('licenseIssueDate').isISO8601(),
  body('carBrand').notEmpty(),
  body('carModel').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const car = cars.find(c => c.brand === req.body.carBrand);
    if (!car || !car.models.includes(req.body.carModel)) {
      return res.status(400).json({ error: 'Неверная комбинация марки и модели' });
    }

    const application = await Application.create({
      ...req.body,
      userId: req.user.id
    });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при создании заявки' });
  }
});

router.get('/my', auth, async (req, res) => {
  try {
    const applications = await Application.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при получении заявок' });
  }
});

router.get('/all', auth, async (req, res) => {
  try {
    console.log('=== ADMIN PANEL ACCESS ===');
    console.log('User ID:', req.user.id);
    console.log('User login:', req.user.login);
    console.log('Full user object:', JSON.stringify(req.user, null, 2));

    const isAdmin = req.user.id === 0 || req.user.login === 'avto2024';
    console.log('Is admin:', isAdmin);

    if (!isAdmin) {
      console.log('Access denied - not admin');
      return res.status(403).json({ error: 'Доступ запрещен. Только для администратора.' });
    }

    console.log('Fetching applications from database...');
    const applications = await Application.findAll({
      include: [{
        model: User,
        attributes: ['id', 'login', 'fullName', 'email', 'phone']
      }],
      order: [['createdAt', 'DESC']]
    });
    
    console.log(`Found ${applications.length} applications`);
    console.log('Applications:', JSON.stringify(applications, null, 2));
    
    res.json(applications);
  } catch (error) {
    console.error('!!! ERROR in admin panel:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({ 
      error: 'Ошибка сервера',
      details: error.message 
    });
  }
});

router.patch('/:id/status', auth, [
  body('status').isIn(['pending', 'approved', 'completed', 'rejected'])
], async (req, res) => {
  try {
    if (req.user.id !== 0) {
      return res.status(403).json({ error: 'Доступ запрещен' });
    }

    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const application = await Application.findByPk(req.params.id);
    if (!application) {
      return res.status(404).json({ error: 'Заявка не найдена' });
    }

    application.status = req.body.status;
    await application.save();

    res.json(application);
  } catch (error) {
    res.status(500).json({ error: 'Ошибка при обновлении статуса' });
  }
});

router.get('/cars', (req, res) => {
  res.json(cars);
});

module.exports = router;