const express = require("express");
const cors = require("cors");
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const logger = require("./middleware/logger");
const productsRouter = require("./routes/products");
const authRouter = require("./routes/auth");
const usersRouter = require("./routes/users");
const { connectRedis } = require('./config/redis');
const config = require("./config");

const app = express();
const PORT = process.env.PORT || config.PORT;
const SERVER_ID = process.env.SERVER_ID || 'default';

app.use(express.json());
app.use(logger);

app.use(cors({
  origin: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  credentials: true
}));

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Интернет-магазин API с RBAC и кэшированием Redis',
      version: '2.0.0',
      description: 'API для управления товарами с системой ролей (RBAC) и кэшированием',
      contact: {
        name: 'Разработчик',
        email: 'developer@example.com'
      }
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: `Сервер ${SERVER_ID}`
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Введите JWT токен в формате: Bearer <token>'
        }
      },
      schemas: {
        User: {
          type: 'object',
          required: ['email', 'first_name', 'last_name', 'password'],
          properties: {
            id: { type: 'string', example: 'u1234567' },
            email: { type: 'string', format: 'email', example: 'user@example.com' },
            first_name: { type: 'string', example: 'Иван' },
            last_name: { type: 'string', example: 'Иванов' },
            role: { type: 'string', enum: ['user', 'seller', 'admin'], example: 'user' },
            isActive: { type: 'boolean', example: true }
          }
        },
        Product: {
          type: 'object',
          required: ['title', 'category', 'price'],
          properties: {
            id: { type: 'string', example: 'p1234567' },
            title: { type: 'string', example: 'Печенье "Юбилейное"' },
            category: { type: 'string', example: 'Сладости' },
            description: { type: 'string', example: 'Классическое хрустящее печенье' },
            price: { type: 'number', minimum: 0, example: 79 }
          }
        },
        Error: {
          type: 'object',
          properties: {
            error: { type: 'string', description: 'Сообщение об ошибке' },
            details: { type: 'string', description: 'Детали ошибки' }
          }
        },
        TokenResponse: {
          type: 'object',
          properties: {
            accessToken: { type: 'string', description: 'JWT access токен (срок жизни 15 минут)' },
            refreshToken: { type: 'string', description: 'JWT refresh токен (срок жизни 7 дней)' },
            user: { $ref: '#/components/schemas/User' }
          }
        }
      }
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth', description: 'Регистрация, вход и управление профилем' },
      { name: 'Users', description: 'Управление пользователями (только для администратора)' },
      { name: 'Products', description: 'Управление товарами (доступ зависит от роли)' }
    ]
  },
  apis: ['./routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
  explorer: true,
  customCss: '.swagger-ui .topbar { display: none }',
  customSiteTitle: "Интернет-магазин API с RBAC и Redis",
  swaggerOptions: {
    persistAuthorization: true,
    displayRequestDuration: true,
    filter: true,
    tryItOutEnabled: true
  }
}));

app.get('/api-docs.json', (req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

app.get("/", (req, res) => {
  res.json({
    message: "Интернет-магазин API с RBAC и кэшированием Redis",
    version: "2.0.0",
    server: SERVER_ID,
    port: PORT,
    docs: "/api-docs"
  });
});

app.get("/api/test", (req, res) => {
  res.json({
    server: SERVER_ID,
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/products", productsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.use((err, req, res, next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

const start = async () => {
  await connectRedis();
  
  app.listen(PORT, () => {
    console.log(`🚀 ${SERVER_ID} запущен на порту ${PORT}`);
    console.log(`📚 Swagger: http://localhost:${PORT}/api-docs`);
  });
};

start();