const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    }
  }
);

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('Подключение к PostgreSQL установлено успешно');

    await sequelize.sync({ alter: true });
    console.log('Модели синхронизированы с базой данных');
  } catch (error) {
    console.error('Ошибка подключения к PostgreSQL:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };