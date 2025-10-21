require('dotenv').config();
const { sequelize, Category, Product, User } = require('../src/models');
const { faker } = require('@faker-js/faker');
const bcrypt = require('bcryptjs');

const seedData = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    await sequelize.sync({ force: true });
    console.log('Database synced.');

    const categories = [];
    for (let i = 0; i < 100; i++) {
      categories.push({
        name: faker.commerce.department(),
        description: faker.lorem.sentence(),
      });
    }
    const createdCategories = await Category.bulkCreate(categories);
    console.log('Categories seeded.');

    const users = [];
    for (let i = 0; i < 100; i++) {
      users.push({
        email: faker.internet.email(),
        password: bcrypt.hashSync(faker.internet.password(), 10),
        role: i === 0 ? 'admin' : 'customer', 
        name: faker.person.fullName(),
      });
    }
    await User.bulkCreate(users);
    console.log('Users seeded.');


    const products = [];
    for (let i = 0; i < 10000; i++) {
      products.push({
        name: faker.commerce.productName(),
        description: faker.commerce.productDescription(),
        price: parseFloat(faker.commerce.price()),
        inventory_quantity: faker.number.int({ min: 0, max: 1000 }),
        category_id: faker.helpers.arrayElement(createdCategories).id,
      });
    }
    await Product.bulkCreate(products);
    console.log('Products seeded.');

    console.log('Seeding completed.');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding:', error);
    process.exit(1);
  }
};

seedData();
