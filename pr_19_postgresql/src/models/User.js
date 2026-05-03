const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  first_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Имя пользователя не может быть пустым'
      },
      len: {
        args: [2, 100],
        msg: 'Имя должно быть от 2 до 100 символов'
      }
    }
  },
  last_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: {
        msg: 'Фамилия пользователя не может быть пустой'
      },
      len: {
        args: [2, 100],
        msg: 'Фамилия должна быть от 2 до 100 символов'
      }
    }
  },
  age: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      isInt: {
        msg: 'Возраст должен быть целым числом'
      },
      min: {
        args: [1],
        msg: 'Возраст должен быть больше 0'
      },
      max: {
        args: [150],
        msg: 'Возраст должен быть меньше 150'
      }
    }
  },
  created_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  
  hooks: {
    beforeUpdate: (user) => {
      user.updated_at = new Date();
    }
  }
});

module.exports = User;