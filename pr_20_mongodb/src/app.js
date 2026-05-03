const express = require('express');
const connectDB = require('./config/database');
const userRoutes = require('./routes/userRoutes');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const start = Date.now();
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);

  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  
  next();
});

app.use('/api/users', userRoutes);

app.get('/', (req, res) => {
  res.json({
    message: 'API для управления пользователями (MongoDB)',
    version: '1.0.0',
    database: 'MongoDB',
    endpoints: {
      'POST /api/users': 'Создание нового пользователя',
      'GET /api/users': 'Получение списка пользователей (с пагинацией и фильтрацией)',
      'GET /api/users/stats': 'Получение статистики по пользователям',
      'GET /api/users/:id': 'Получение конкретного пользователя',
      'PATCH /api/users/:id': 'Обновление информации пользователя',
      'DELETE /api/users/:id': 'Удаление пользователя',
      'DELETE /api/users': 'Удаление всех пользователей'
    },
    queryParams: {
      'search': 'Поиск по имени или фамилии',
      'min_age': 'Минимальный возраст',
      'max_age': 'Максимальный возраст',
      'sort_by': 'Поле для сортировки (по умолчанию: created_at)',
      'order': 'Порядок сортировки: asc или desc (по умолчанию: desc)',
      'page': 'Номер страницы (по умолчанию: 1)',
      'limit': 'Количество записей на странице (по умолчанию: 10)'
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
    console.log('Сервер запущен!');
    console.log(`Порт: ${PORT}`);
    console.log(`URL: http://localhost:${PORT}`);
    console.log(`API: http://localhost:${PORT}/api/users`);
  });
};

start();