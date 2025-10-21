const express = require('express');
const { auth, requireRole } = require('../middleware/auth');
const { Op } = require('sequelize');
const { Category, Product, Order, OrderItem, InventoryLog, sequelize } = require('../models');
const cache = require('../utils/cache');

const router = express.Router();

router.use(auth);
router.use(requireRole('customer'));

/**
 * @swagger
 * /api/customer/products:
 *   get:
 *     summary: Get products available for purchase
 *     tags: [Customer, Products]
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search by product name
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: integer
 *         description: Filter by category ID
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of available products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 products:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Product'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     total:
 *                       type: integer
 *                     page:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       500:
 *         description: Internal server error
 */
router.get('/products', async (req, res) => {
  const { search, category_id, page = 1, limit = 10 } = req.query;
  try {
    const offset = (page - 1) * limit;
    const where = { inventory_quantity: { [Op.gt]: 0 } };
    if (search) {
      where.name = { [Op.iLike]: `%${search}%` };
    }
    if (category_id) {
      where.category_id = category_id;
    }
    const products = await Product.findAndCountAll({
      where,
      include: Category,
      limit: parseInt(limit),
      offset: parseInt(offset),
    });
    res.json({
      products: products.rows,
      pagination: {
        total: products.count,
        page: parseInt(page),
        totalPages: Math.ceil(products.count / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/categories', async (req, res) => {
  try {
    let categories = await cache.get('categories');
    if (!categories) {
      categories = await Category.findAll();
      await cache.set('categories', categories);
    } else {
      categories = JSON.parse(categories);
    }
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/orders', async (req, res) => {
  const { items } = req.body;
  const userId = req.user.id;

  const transaction = await sequelize.transaction();

  try {
    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const { product_id, quantity } = item;

     
      const product = await Product.findByPk(product_id, { lock: transaction.LOCK.UPDATE, transaction });
      if (!product || product.inventory_quantity < quantity) {
        await transaction.rollback();
        return res.status(400).json({ error: `Insufficient inventory for product ${product_id}` });
      }

      const priceAtTime = product.price;
      totalAmount += priceAtTime * quantity;

      product.inventory_quantity -= quantity;
      await product.save({ transaction });

      await InventoryLog.create({ product_id, change_quantity: -quantity, reason: 'purchase' }, { transaction });

      orderItems.push({
        product_id,
        quantity,
        price_at_time: priceAtTime,
      });
    }

    const order = await Order.create({ user_id: userId, total_amount: totalAmount }, { transaction });

    for (const item of orderItems) {
      item.order_id = order.id;
      await OrderItem.create(item, { transaction });
    }

    await transaction.commit();
    res.status(201).json({ message: 'Order created', order });
  } catch (error) {
    await transaction.rollback();
    res.status(500).json({ error: error.message });
  }
});

router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { user_id: req.user.id },
      include: [
        {
          model: OrderItem,
          include: Product,
        },
      ],
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
