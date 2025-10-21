require('dotenv').config();
const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const customerRoutes = require('./routes/customer');

const app = express();

app.use(express.json());

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'SmartShop API',
    version: '1.0.0',
    description: 'SmartShop backend API for admin product management and customer purchasing',
  },
  servers: [
    {
      url: 'http://localhost:3000',
      description: 'Development server',
    },
  ],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
          },
          email: {
            type: 'string',
            format: 'email',
          },
          name: {
            type: 'string',
          },
          role: {
            type: 'string',
            enum: ['customer', 'admin'],
          },
        },
      },
      Category: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
          },
          name: {
            type: 'string',
          },
          description: {
            type: 'string',
          },
        },
      },
      Product: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
          },
          name: {
            type: 'string',
          },
          description: {
            type: 'string',
          },
          price: {
            type: 'number',
          },
          inventory_quantity: {
            type: 'integer',
          },
          category_id: {
            type: 'integer',
          },
          category: {
            $ref: '#/components/schemas/Category',
          },
        },
      },
      InventoryLog: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
          },
          product_id: {
            type: 'integer',
          },
          change_quantity: {
            type: 'integer',
          },
          reason: {
            type: 'string',
          },
          created_at: {
            type: 'string',
            format: 'date-time',
          },
          product: {
            $ref: '#/components/schemas/Product',
          },
        },
      },
      Order: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
          },
          user_id: {
            type: 'integer',
          },
          total_amount: {
            type: 'number',
          },
          created_at: {
            type: 'string',
            format: 'date-time',
          },
        },
      },
      OrderItem: {
        type: 'object',
        properties: {
          id: {
            type: 'integer',
          },
          order_id: {
            type: 'integer',
          },
          product_id: {
            type: 'integer',
          },
          quantity: {
            type: 'integer',
          },
          price_at_time: {
            type: 'number',
          },
        },
      },
    },
  },
  tags: [
    {
      name: 'Authentication',
      description: 'Authentication endpoints',
    },
    {
      name: 'Admin',
      description: 'Admin management endpoints',
    },
    {
      name: 'Categories',
      description: 'Category management',
    },
    {
      name: 'Products',
      description: 'Product management',
    },
    {
      name: 'Customer',
      description: 'Customer purchasing endpoints',
    },
  ],
  security: [
    {
      BearerAuth: [],
    },
  ],
};

const options = {
  swaggerDefinition,
  apis: ['./src/routes/*.js'], 
};

const swaggerSpec = swaggerJsdoc(options);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/customer', customerRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Swagger docs at http://localhost:${PORT}/api-docs`);
});

module.exports = app;
