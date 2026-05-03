const { createClient } = require('redis');

const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://localhost:6379'
});

redisClient.on('error', (err) => {
  console.error('Redis Client Error:', err);
});

redisClient.on('connect', () => {
  console.log('Redis подключен');
});

const connectRedis = async () => {
  try {
    await redisClient.connect();
    console.log('Redis готов к работе');
  } catch (error) {
    console.error('Ошибка подключения к Redis:', error.message);
  }
};

module.exports = { redisClient, connectRedis };