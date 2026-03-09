const { query } = require('../database/connection');

class OrderModel {
    // Transformar dados do formato da API para o formato do banco
    static transformOrderData(apiData) {
        return {
            orderId: apiData.numeroPedido,
            value: apiData.valorTotal,
            creationDate: apiData.dataCriacao || new Date().toISOString(),
            items: apiData.items?.map(item => ({
                productId: item.idItem,
                quantity: item.quantidadeItem,
                price: item.valorItem
            })) || []
        };
    }

    // Transformar dados do formato do banco para o formato da API
    static transformOrderToAPI(dbData) {
        return {
            numeroPedido: dbData.orderid,
            valorTotal: parseFloat(dbData.value),
            dataCriacao: dbData.creationdate,
            items: dbData.items?.map(item => ({
                idItem: item.productid,
                quantidadeItem: item.quantity,
                valorItem: parseFloat(item.price)
            })) || []
        };
    }

    // Criar novo pedido
    static async create(orderData) {
        const client = await query.pool.connect();
        try {
            await client.query('BEGIN');
            
            // Inserir pedido
            const orderQuery = `
                INSERT INTO orders (orderId, value, creationDate) 
                VALUES ($1, $2, $3) 
                RETURNING *
            `;
            const orderResult = await client.query(orderQuery, [
                orderData.orderId, 
                orderData.value, 
                orderData.creationDate
            ]);

            // Inserir itens
            if (orderData.items && orderData.items.length > 0) {
                const itemQuery = `
                    INSERT INTO items (orderId, productId, quantity, price) 
                    VALUES ($1, $2, $3, $4)
                `;
                
                for (const item of orderData.items) {
                    await client.query(itemQuery, [
                        orderData.orderId,
                        item.productId,
                        item.quantity,
                        item.price
                    ]);
                }
            }

            await client.query('COMMIT');
            
            // Buscar pedido completo com itens
            return await this.findById(orderData.orderId);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Buscar pedido por ID
    static async findById(orderId) {
        const orderQuery = `
            SELECT 
                o.orderid,
                o.value,
                o.creationdate,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'productId', i.productid,
                            'quantity', i.quantity,
                            'price', i.price
                        )
                    ) FILTER (WHERE i.productid IS NOT NULL), 
                    '[]'::json
                ) as items
            FROM orders o
            LEFT JOIN items i ON o.orderid = i.orderid
            WHERE o.orderid = $1
            GROUP BY o.orderid, o.value, o.creationdate
        `;
        
        const result = await query(orderQuery, [orderId]);
        return result.rows[0] || null;
    }

    // Listar todos os pedidos
    static async findAll() {
        const orderQuery = `
            SELECT 
                o.orderid,
                o.value,
                o.creationdate,
                COALESCE(
                    json_agg(
                        json_build_object(
                            'productId', i.productid,
                            'quantity', i.quantity,
                            'price', i.price
                        )
                    ) FILTER (WHERE i.productid IS NOT NULL), 
                    '[]'::json
                ) as items
            FROM orders o
            LEFT JOIN items i ON o.orderid = i.orderid
            GROUP BY o.orderid, o.value, o.creationdate
            ORDER BY o.creationdate DESC
        `;
        
        const result = await query(orderQuery);
        return result.rows;
    }

    // Atualizar pedido
    static async update(orderId, orderData) {
        const client = await query.pool.connect();
        try {
            await client.query('BEGIN');
            
            // Atualizar pedido
            const orderQuery = `
                UPDATE orders 
                SET value = $1, creationDate = $2 
                WHERE orderId = $3 
                RETURNING *
            `;
            await client.query(orderQuery, [
                orderData.value, 
                orderData.creationDate, 
                orderId
            ]);

            // Remover itens existentes
            await client.query('DELETE FROM items WHERE orderId = $1', [orderId]);

            // Inserir novos itens
            if (orderData.items && orderData.items.length > 0) {
                const itemQuery = `
                    INSERT INTO items (orderId, productId, quantity, price) 
                    VALUES ($1, $2, $3, $4)
                `;
                
                for (const item of orderData.items) {
                    await client.query(itemQuery, [
                        orderId,
                        item.productId,
                        item.quantity,
                        item.price
                    ]);
                }
            }

            await client.query('COMMIT');
            
            // Buscar pedido atualizado
            return await this.findById(orderId);
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    }

    // Deletar pedido
    static async delete(orderId) {
        const deleteQuery = 'DELETE FROM orders WHERE orderId = $1 RETURNING *';
        const result = await query(deleteQuery, [orderId]);
        return result.rows[0] || null;
    }

    // Verificar se pedido existe
    static async exists(orderId) {
        const queryText = 'SELECT 1 FROM orders WHERE orderId = $1';
        const result = await query(queryText, [orderId]);
        return result.rows.length > 0;
    }
}

module.exports = OrderModel;
