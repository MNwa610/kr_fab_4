const express = require('express');
const { connectDB } = require('./config/database');
const userRoutes = require('./routes/userRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});
app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'API для управления пользователями',
    version: '1.0.0',
    endpoints: {
      'POST /api/users': 'Создание нового пользователя',
      'GET /api/users': 'Получение списка пользователей',
      'GET /api/users/:id': 'Получение конкретного пользователя',
      'PATCH /api/users/:id': 'Обновление информации пользователя',
      'DELETE /api/users/:id': 'Удаление пользователя'
    }
  });
});

app.use((req, res) => {
  res.status(404).json({
    error: 'Маршрут не найден'
  });
});

app.use((err, req, res, next) => {
  console.error('Необработанная ошибка:', err);
  res.status(500).json({
    error: 'Внутренняя ошибка сервера'
  });
});

const start = async () => {
  await connectDB();
  
  app.listen(PORT, () => {
    console.log(`Сервер запущен на http://localhost:${PORT}`);
    console.log(`API доступно по адресу http://localhost:${PORT}/api/users`);
  });
};

start();