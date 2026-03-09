const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const orderRoutes = require('./routes/orderRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet()); // Segurança
app.use(cors()); // CORS
app.use(express.json({ limit: '10mb' })); // Parse JSON
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded

// Configuração do Swagger
const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API de Gerenciamento de Pedidos',
            version: '1.0.0',
            description: 'API RESTful para gerenciamento de pedidos com PostgreSQL',
            contact: {
                name: 'API Support',
                email: 'support@orderapi.com'
            }
        },
        servers: [
            {
                url: `http://localhost:${PORT}`,
                description: 'Servidor de desenvolvimento'
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            }
        }
    },
    apis: ['./src/routes/*.js'], // Arquivos com anotações Swagger
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Rotas da documentação Swagger
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    explorer: true,
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'API de Pedidos - Documentação'
}));

// Rota raiz
app.get('/', (req, res) => {
    res.json({
        message: 'API de Gerenciamento de Pedidos',
        version: '1.0.0',
        documentation: '/api-docs',
        endpoints: {
            auth: 'POST /order/auth/login',
            create: 'POST /order',
            list: 'GET /order/list',
            get: 'GET /order/:orderId',
            update: 'PUT /order/:orderId',
            delete: 'DELETE /order/:orderId'
        }
    });
});

// Rotas da API
app.use('/order', orderRoutes);

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
    console.error('Erro não tratado:', err);
    res.status(500).json({
        error: 'Erro interno do servidor',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Algo deu errado'
    });
});

// Middleware para rotas não encontradas
app.use('*', (req, res) => {
    res.status(404).json({
        error: 'Rota não encontrada',
        message: `A rota ${req.method} ${req.originalUrl} não existe`
    });
});

// Iniciar servidor
const server = app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando na porta ${PORT}`);
    console.log(`📚 Documentação Swagger: http://localhost:${PORT}/api-docs`);
    console.log(`🏠 API Base: http://localhost:${PORT}/`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
    console.log('SIGTERM recebido, fechando servidor...');
    server.close(() => {
        console.log('Servidor fechado');
        process.exit(0);
    });
});

process.on('SIGINT', () => {
    console.log('SIGINT recebido, fechando servidor...');
    server.close(() => {
        console.log('Servidor fechado');
        process.exit(0);
    });
});

module.exports = app;
