const sequelize = require('../config/database');
const Category = require('./Category');
const Product = require('./Product');
const User = require('./User');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const InventoryLog = require('./InventoryLog');


Category.hasMany(Product, { foreignKey: 'category_id' });
Product.belongsTo(Category, { foreignKey: 'category_id' });

User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

OrderItem.belongsTo(Product, { foreignKey: 'product_id' });
Product.hasMany(OrderItem, { foreignKey: 'product_id' });

Product.hasMany(InventoryLog, { foreignKey: 'product_id' });
InventoryLog.belongsTo(Product, { foreignKey: 'product_id' });

module.exports = {
  sequelize,
  Category,
  Product,
  User,
  Order,
  OrderItem,
  InventoryLog,
};
