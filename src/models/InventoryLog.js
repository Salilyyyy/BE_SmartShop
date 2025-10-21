const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const InventoryLog = sequelize.define('InventoryLog', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  product_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Products',
      key: 'id'
    }
  },
  change_quantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  reason: {
    type: DataTypes.ENUM('restock', 'purchase'),
    allowNull: false,
  },
}, {
  timestamps: true,
  indexes: [
    { fields: ['product_id'] },
    { fields: ['createdAt'] },
  ],
});

module.exports = InventoryLog;
