-- Criar banco de dados (se necessário)
-- CREATE DATABASE order_db;

-- Usar o banco de dados
-- \c order_db;

-- Tabela de Pedidos
CREATE TABLE IF NOT EXISTS orders (
    orderId VARCHAR(50) PRIMARY KEY,
    value DECIMAL(10,2) NOT NULL,
    creationDate TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Itens dos Pedidos
CREATE TABLE IF NOT EXISTS items (
    orderId VARCHAR(50) REFERENCES orders(orderId) ON DELETE CASCADE,
    productId VARCHAR(50) NOT NULL,
    quantity INTEGER NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    PRIMARY KEY (orderId, productId)
);

-- Índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_orders_creation_date ON orders(creationDate);
CREATE INDEX IF NOT EXISTS idx_items_product_id ON items(productId);

-- Inserir dados de exemplo (opcional)
INSERT INTO orders (orderId, value, creationDate) VALUES 
('v10089016vdb', 10000.00, '2023-07-19T12:24:11.529Z')
ON CONFLICT (orderId) DO NOTHING;

INSERT INTO items (orderId, productId, quantity, price) VALUES 
('v10089016vdb', '2434', 1, 1000.00)
ON CONFLICT (orderId, productId) DO NOTHING;
