const OrderModel = require('../models/orderModel');
const Joi = require('joi');

// Schema de validação para criação/atualização de pedidos
const orderSchema = Joi.object({
    numeroPedido: Joi.string().required().min(1).max(50),
    valorTotal: Joi.number().required().positive(),
    dataCriacao: Joi.date().iso().optional(),
    items: Joi.array().items(
        Joi.object({
            idItem: Joi.string().required(),
            quantidadeItem: Joi.number().integer().positive().required(),
            valorItem: Joi.number().positive().required()
        })
    ).optional()
});

// Middleware de validação
const validateOrder = (req, res, next) => {
    const { error } = orderSchema.validate(req.body);
    if (error) {
        return res.status(400).json({
            error: 'Dados inválidos',
            details: error.details.map(detail => detail.message)
        });
    }
    next();
};

// Criar novo pedido
const createOrder = async (req, res) => {
    try {
        // Transformar dados para o formato do banco
        const orderData = OrderModel.transformOrderData(req.body);
        
        // Verificar se pedido já existe
        const existingOrder = await OrderModel.exists(orderData.orderId);
        if (existingOrder) {
            return res.status(409).json({
                error: 'Pedido já existe',
                orderId: orderData.orderId
            });
        }

        // Criar pedido
        const newOrder = await OrderModel.create(orderData);
        
        // Transformar resposta para o formato da API
        const response = OrderModel.transformOrderToAPI(newOrder);
        
        res.status(201).json({
            message: 'Pedido criado com sucesso',
            data: response
        });
    } catch (error) {
        console.error('Erro ao criar pedido:', error);
        res.status(500).json({
            error: 'Erro interno do servidor',
            details: error.message
        });
    }
};

// Obter pedido por ID
const getOrderById = async (req, res) => {
    try {
        const { orderId } = req.params;
        
        const order = await OrderModel.findById(orderId);
        
        if (!order) {
            return res.status(404).json({
                error: 'Pedido não encontrado',
                orderId: orderId
            });
        }

        // Transformar resposta para o formato da API
        const response = OrderModel.transformOrderToAPI(order);
        
        res.json({
            message: 'Pedido encontrado',
            data: response
        });
    } catch (error) {
        console.error('Erro ao buscar pedido:', error);
        res.status(500).json({
            error: 'Erro interno do servidor',
            details: error.message
        });
    }
};

// Listar todos os pedidos
const listOrders = async (req, res) => {
    try {
        const orders = await OrderModel.findAll();
        
        // Transformar resposta para o formato da API
        const response = orders.map(order => OrderModel.transformOrderToAPI(order));
        
        res.json({
            message: 'Pedidos listados com sucesso',
            data: response,
            total: response.length
        });
    } catch (error) {
        console.error('Erro ao listar pedidos:', error);
        res.status(500).json({
            error: 'Erro interno do servidor',
            details: error.message
        });
    }
};

// Atualizar pedido
const updateOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        
        // Verificar se pedido existe
        const existingOrder = await OrderModel.exists(orderId);
        if (!existingOrder) {
            return res.status(404).json({
                error: 'Pedido não encontrado',
                orderId: orderId
            });
        }

        // Transformar dados para o formato do banco
        const orderData = OrderModel.transformOrderData(req.body);
        
        // Atualizar pedido
        const updatedOrder = await OrderModel.update(orderId, orderData);
        
        // Transformar resposta para o formato da API
        const response = OrderModel.transformOrderToAPI(updatedOrder);
        
        res.json({
            message: 'Pedido atualizado com sucesso',
            data: response
        });
    } catch (error) {
        console.error('Erro ao atualizar pedido:', error);
        res.status(500).json({
            error: 'Erro interno do servidor',
            details: error.message
        });
    }
};

// Deletar pedido
const deleteOrder = async (req, res) => {
    try {
        const { orderId } = req.params;
        
        // Verificar se pedido existe
        const existingOrder = await OrderModel.exists(orderId);
        if (!existingOrder) {
            return res.status(404).json({
                error: 'Pedido não encontrado',
                orderId: orderId
            });
        }

        // Deletar pedido
        const deletedOrder = await OrderModel.delete(orderId);
        
        res.json({
            message: 'Pedido deletado com sucesso',
            data: {
                orderId: deletedOrder.orderid
            }
        });
    } catch (error) {
        console.error('Erro ao deletar pedido:', error);
        res.status(500).json({
            error: 'Erro interno do servidor',
            details: error.message
        });
    }
};

// Endpoint de autenticação (login simples)
const login = async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Validação simples (em produção, usar bcrypt e banco de dados)
        if (!username || !password) {
            return res.status(400).json({
                error: 'Usuário e senha são obrigatórios'
            });
        }

        // Simulação de usuário (em produção, buscar no banco de dados)
        if (username === 'admin' && password === 'admin123') {
            const { generateToken } = require('../middleware/auth');
            const token = generateToken({ id: 1, username: 'admin' });
            
            res.json({
                message: 'Login realizado com sucesso',
                token: token,
                user: { id: 1, username: 'admin' }
            });
        } else {
            res.status(401).json({
                error: 'Credenciais inválidas'
            });
        }
    } catch (error) {
        console.error('Erro no login:', error);
        res.status(500).json({
            error: 'Erro interno do servidor',
            details: error.message
        });
    }
};

module.exports = {
    createOrder,
    getOrderById,
    listOrders,
    updateOrder,
    deleteOrder,
    login,
    validateOrder
};
