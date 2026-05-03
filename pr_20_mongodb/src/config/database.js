const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    
    console.log(`MongoDB подключена: ${conn.connection.host}`);
    console.log(`База данных: ${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('Ошибка подключения к MongoDB:', err);
    });
    
    mongoose.connection.on('disconnected', () => {
      console.log('MongoDB отключена');
    });
    
  } catch (error) {
    console.error('Ошибка при подключении к MongoDB:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;
