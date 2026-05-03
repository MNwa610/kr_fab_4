const express = require('express');
const router = express.Router();
const { Op } = require('sequelize');
const User = require('../models/User');

router.post('/', async (req, res) => {
  try {
    const { first_name, last_name, age } = req.body;

    if (!first_name || !last_name || !age) {
      return res.status(400).json({
        error: 'Все поля обязательны: first_name, last_name, age'
      });
    }

    const user = await User.create({
      first_name,
      last_name,
      age
    });

    res.status(201).json({
      message: 'Пользователь успешно создан',
      user
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        error: 'Ошибка валидации',
        details: error.errors.map(e => e.message)
      });
    }
    
    console.error('Ошибка при создании пользователя:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.get('/', async (req, res) => {
  try {
    const { search, min_age, max_age, sort_by, order } = req.query;

    const where = {};
    
    if (search) {
      where[Op.or] = [
        { first_name: { [Op.iLike]: `%${search}%` } },
        { last_name: { [Op.iLike]: `%${search}%` } }
      ];
    }
    
    if (min_age) {
      where.age = { ...where.age, [Op.gte]: parseInt(min_age) };
    }
    
    if (max_age) {
      where.age = { ...where.age, [Op.lte]: parseInt(max_age) };
    }

    const orderClause = [];
    if (sort_by) {
      const sortOrder = order === 'desc' ? 'DESC' : 'ASC';
      orderClause.push([sort_by, sortOrder]);
    } else {
      orderClause.push(['created_at', 'DESC']);
    }
    
    const users = await User.findAll({
      where,
      order: orderClause
    });
    
    res.json({
      count: users.length,
      users
    });
  } catch (error) {
    console.error('Ошибка при получении пользователей:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        error: 'Пользователь не найден'
      });
    }
    
    res.json({ user });
  } catch (error) {
    console.error('Ошибка при получении пользователя:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        error: 'Пользователь не найден'
      });
    }
    
    const { first_name, last_name, age } = req.body;

    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (age !== undefined) updateData.age = age;
    
    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        error: 'Не указаны поля для обновления'
      });
    }
    
    await user.update(updateData);

    await user.reload();
    
    res.json({
      message: 'Пользователь успешно обновлен',
      user
    });
  } catch (error) {
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        error: 'Ошибка валидации',
        details: error.errors.map(e => e.message)
      });
    }
    
    console.error('Ошибка при обновлении пользователя:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        error: 'Пользователь не найден'
      });
    }
    
    await user.destroy();
    
    res.json({
      message: 'Пользователь успешно удален',
      deletedUser: {
        id: user.id,
        first_name: user.first_name,
        last_name: user.last_name
      }
    });
  } catch (error) {
    console.error('Ошибка при удалении пользователя:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

module.exports = router;