const sequelize = require('../config/database');
const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  login: {
    type: DataTypes.STRING,
    unique: true,
    allowNull: false
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  fullName: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      is: /^[А-Яа-яЁё\s]+$/
    }
  },
  phone: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      is: /^\+7\(\d{3}\)-\d{3}-\d{2}-\d{2}$/
    }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      isEmail: true
    }
  }
});

User.beforeCreate(async (user) => {
  user.password = await bcrypt.hash(user.password, 10);
});

const Application = sequelize.define('Application', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  address: {
    type: DataTypes.STRING,
    allowNull: false
  },
  contactPhone: {
    type: DataTypes.STRING,
    allowNull: false
  },
  desiredDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  licenseSeries: {
    type: DataTypes.STRING,
    allowNull: false
  },
  licenseNumber: {
    type: DataTypes.STRING,
    allowNull: false
  },
  licenseIssueDate: {
    type: DataTypes.DATE,
    allowNull: false
  },
  carBrand: {
    type: DataTypes.STRING,
    allowNull: false
  },
  carModel: {
    type: DataTypes.STRING,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'completed', 'rejected'),
    defaultValue: 'pending'
  }
});

User.hasMany(Application, { foreignKey: 'userId' });
Application.belongsTo(User, { foreignKey: 'userId' });

const cars = [
  { brand: 'Toyota', models: ['Camry', 'Corolla', 'RAV4'] },
  { brand: 'Honda', models: ['Civic', 'Accord', 'CR-V'] },
  { brand: 'BMW', models: ['X5', '3 Series', '5 Series'] }
];

module.exports = { sequelize, User, Application, cars };