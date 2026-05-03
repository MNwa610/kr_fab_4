const { redisClient } = require('../config/redis');

const CACHE_TTL = {
  USERS: 60,     
  PRODUCTS: 600,  
};

/**
 * Middleware для чтения данных из кэша
 * @param {Function} keyBuilder - функция для построения ключа кэша
 * @param {number} ttl - время жизни кэша в секундах
 */
function cacheMiddleware(keyBuilder, ttl = 60) {
  return async (req, res, next) => {
    try {
      if (!redisClient.isReady) {
        return next();
      }

      const key = typeof keyBuilder === 'function' 
        ? keyBuilder(req) 
        : keyBuilder;

      const cachedData = await redisClient.get(key);
      
      if (cachedData) {
        console.log(`Данные из кэша: ${key}`);
        return res.json({
          source: 'cache',
          data: JSON.parse(cachedData)
        });
      }

      req.cacheKey = key;
      req.cacheTTL = ttl;
      
      next();
    } catch (err) {
      console.error('Ошибка чтения из кэша:', err);
      next(); 
    }
  };
}

/**
 * Сохранение данных в кэш
 * @param {string} key - ключ кэша
 * @param {*} data - данные для сохранения
 * @param {number} ttl - время жизни в секундах
 */
async function saveToCache(key, data, ttl = 60) {
  try {
    if (!redisClient.isReady) return;
    
    await redisClient.set(key, JSON.stringify(data), {
      EX: ttl
    });
    console.log(`Данные сохранены в кэш: ${key}`);
  } catch (err) {
    console.error('Ошибка сохранения в кэш:', err);
  }
}

/**
 * Инвалидация (очистка) кэша по шаблону
 * @param {string} pattern - шаблон ключей (например, "users:*")
 */
async function invalidateCache(pattern) {
  try {
    if (!redisClient.isReady) return;

    const keys = await redisClient.keys(pattern);
    
    if (keys.length > 0) {
      await redisClient.del(keys);
      console.log(`Кэш очищен: ${pattern} (${keys.length} ключей)`);
    }
  } catch (err) {
    console.error('Ошибка очистки кэша:', err);
  }
}

/**
 * Инвалидация кэша пользователей
 */
async function invalidateUsersCache(userId = null) {
  try {
    if (!redisClient.isReady) return;

    await redisClient.del('users:all');

    if (userId) {
      await redisClient.del(`users:${userId}`);
    }
    
    console.log('Кэш пользователей очищен');
  } catch (err) {
    console.error('Ошибка очистки кэша пользователей:', err);
  }
}

/**
 * Инвалидация кэша товаров
 */
async function invalidateProductsCache(productId = null) {
  try {
    if (!redisClient.isReady) return;

    await redisClient.del('products:all');

    if (productId) {
      await redisClient.del(`products:${productId}`);
    }
    
    console.log('Кэш товаров очищен');
  } catch (err) {
    console.error('Ошибка очистки кэша товаров:', err);
  }
}

module.exports = {
  CACHE_TTL,
  cacheMiddleware,
  saveToCache,
  invalidateCache,
  invalidateUsersCache,
  invalidateProductsCache
};