const express = require('express');
const router = express.Router();
const User = require('../models/User');

router.post('/', async (req, res) => {
  try {
    const { first_name, last_name, age, email } = req.body;

    if (!first_name || !last_name || !age) {
      return res.status(400).json({
        error: 'Обязательные поля: first_name, last_name, age'
      });
    }

    const user = new User({
      first_name,
      last_name,
      age,
      email
    });

    await user.save();

    res.status(201).json({
      message: 'Пользователь успешно создан',
      user
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        error: 'Ошибка валидации',
        details: errors
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'Пользователь с таким email уже существует'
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
    const { 
      search, 
      min_age, 
      max_age, 
      sort_by = 'created_at', 
      order = 'desc',
      page = 1,
      limit = 10
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { first_name: { $regex: search, $options: 'i' } },
        { last_name: { $regex: search, $options: 'i' } }
      ];
    }

    if (min_age || max_age) {
      filter.age = {};
      if (min_age) filter.age.$gte = parseInt(min_age);
      if (max_age) filter.age.$lte = parseInt(max_age);
    }

    const sortOrder = order === 'asc' ? 1 : -1;
    const sort = { [sort_by]: sortOrder };

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const [users, totalCount] = await Promise.all([
      User.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(limitNum)
        .select('-__v'),
      User.countDocuments(filter)
    ]);

    res.json({
      count: users.length,
      total: totalCount,
      page: pageNum,
      totalPages: Math.ceil(totalCount / limitNum),
      users
    });

  } catch (error) {
    console.error('Ошибка при получении пользователей:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.get('/stats', async (req, res) => {
  try {
    const stats = await User.aggregate([
      {
        $group: {
          _id: null,
          totalUsers: { $sum: 1 },
          averageAge: { $avg: '$age' },
          minAge: { $min: '$age' },
          maxAge: { $max: '$age' }
        }
      }
    ]);

    const ageGroups = await User.aggregate([
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $lt: ['$age', 18] }, then: '0-17' },
                { case: { $lt: ['$age', 30] }, then: '18-29' },
                { case: { $lt: ['$age', 50] }, then: '30-49' },
                { case: { $lt: ['$age', 65] }, then: '50-64' }
              ],
              default: '65+'
            }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      stats: stats[0] || {},
      ageGroups
    });

  } catch (error) {
    console.error('Ошибка при получении статистики:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');

    if (!user) {
      return res.status(404).json({
        error: 'Пользователь не найден'
      });
    }

    res.json({ 
      user,
      ageCategory: user.getAgeCategory()
    });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        error: 'Некорректный ID пользователя'
      });
    }

    console.error('Ошибка при получении пользователя:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.patch('/:id', async (req, res) => {
  try {
    const { first_name, last_name, age, email } = req.body;

    if (!first_name && !last_name && !age && email === undefined) {
      return res.status(400).json({
        error: 'Не указаны поля для обновления'
      });
    }

    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (age !== undefined) updateData.age = age;
    if (email !== undefined) updateData.email = email;

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { 
        new: true, 
        runValidators: true 
      }
    ).select('-__v');

    if (!user) {
      return res.status(404).json({
        error: 'Пользователь не найден'
      });
    }

    res.json({
      message: 'Пользователь успешно обновлен',
      user
    });

  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message);
      return res.status(400).json({
        error: 'Ошибка валидации',
        details: errors
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        error: 'Пользователь с таким email уже существует'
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
    const user = await User.findByIdAndDelete(req.params.id);

    if (!user) {
      return res.status(404).json({
        error: 'Пользователь не найден'
      });
    }

    res.json({
      message: 'Пользователь успешно удален',
      deletedUser: {
        id: user._id,
        first_name: user.first_name,
        last_name: user.last_name,
        full_name: user.full_name
      }
    });

  } catch (error) {
    if (error.kind === 'ObjectId') {
      return res.status(400).json({
        error: 'Некорректный ID пользователя'
      });
    }

    console.error('Ошибка при удалении пользователя:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

router.delete('/', async (req, res) => {
  try {
    const result = await User.deleteMany({});
    
    res.json({
      message: 'Все пользователи удалены',
      deletedCount: result.deletedCount
    });

  } catch (error) {
    console.error('Ошибка при удалении пользователей:', error);
    res.status(500).json({
      error: 'Внутренняя ошибка сервера'
    });
  }
});

module.exports = router;