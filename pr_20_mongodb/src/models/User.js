const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  first_name: {
    type: String,
    required: [true, 'Имя пользователя обязательно'],
    trim: true,
    minlength: [2, 'Имя должно быть минимум 2 символа'],
    maxlength: [100, 'Имя должно быть максимум 100 символов'],
    validate: {
      validator: function(v) {
        return /^[a-zA-Zа-яА-ЯёЁ\s-]+$/.test(v);
      },
      message: 'Имя может содержать только буквы, пробелы и дефисы'
    }
  },
  
  last_name: {
    type: String,
    required: [true, 'Фамилия пользователя обязательна'],
    trim: true,
    minlength: [2, 'Фамилия должна быть минимум 2 символа'],
    maxlength: [100, 'Фамилия должна быть максимум 100 символов'],
    validate: {
      validator: function(v) {
        return /^[a-zA-Zа-яА-ЯёЁ\s-]+$/.test(v);
      },
      message: 'Фамилия может содержать только буквы, пробелы и дефисы'
    }
  },
  
  age: {
    type: Number,
    required: [true, 'Возраст обязателен'],
    min: [1, 'Возраст должен быть больше 0'],
    max: [150, 'Возраст должен быть меньше 150'],
    validate: {
      validator: Number.isInteger,
      message: 'Возраст должен быть целым числом'
    }
  },
  
  email: {
    type: String,
    unique: true,
    sparse: true, 
    lowercase: true,
    trim: true,
    validate: {
      validator: function(v) {
        if (!v) return true;
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: 'Некорректный формат email'
    }
  }
  
}, {
  timestamps: {
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  },

  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

userSchema.virtual('full_name').get(function() {
  return `${this.first_name} ${this.last_name}`;
});

userSchema.index({ first_name: 1, last_name: 1 });
userSchema.index({ age: 1 });
userSchema.index({ created_at: -1 });

userSchema.methods.getAgeCategory = function() {
  if (this.age < 18) return 'несовершеннолетний';
  if (this.age < 65) return 'взрослый';
  return 'пожилой';
};

userSchema.statics.findByAgeRange = function(min, max) {
  return this.find({
    age: { $gte: min, $lte: max }
  }).sort({ age: 1 });
};

userSchema.pre('save', function(next) {
  console.log(`Сохранение пользователя: ${this.first_name} ${this.last_name}`);
  next();
});

userSchema.post('save', function(doc, next) {
  console.log(`Пользователь сохранен с ID: ${doc._id}`);
  next();
});

const User = mongoose.model('User', userSchema);

module.exports = User;