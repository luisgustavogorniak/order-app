# API de Gerenciamento de Pedidos

API RESTful para gerenciamento de pedidos construída com Node.js, Express e PostgreSQL.

## Funcionalidades

- Operações CRUD completas para pedidos
- Transformação de dados entre formatos da API e do banco
- Autenticação JWT
- Banco de dados relacional PostgreSQL
- Validação de entrada e tratamento de erros

## Endpoints da API

### Autenticação
- `POST /order/auth/login` - Login e geração de token JWT

### Pedidos
- `POST /order` - Criar novo pedido
- `GET /order/:orderId` - Obter pedido por ID
- `GET /order/list` - Listar todos os pedidos
- `PUT /order/:orderId` - Atualizar pedido
- `DELETE /order/:orderId` - Deletar pedido

## Instalação

### Pré-requisitos
- Node.js (v14+)
- PostgreSQL
- npm

### 1. Configurar banco de dados
```bash
# Criar banco de dados
createdb order_db

# Executar script de inicialização
psql -d order_db -f database/init.sql
```

### 2. Configurar ambiente
Copie o arquivo `.env` e configure suas credenciais do banco:

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=order_db
DB_USER=postgres
DB_PASSWORD=sua_senha
PORT=3000
JWT_SECRET=sua_chave_secreta
```

### 3. Instalar dependências e iniciar
```bash
npm install
npm run dev
```

O servidor rodará em `http://localhost:3000`

## Uso

### Login
```bash
curl -X POST http://localhost:3000/order/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Criar Pedido
```bash
curl -X POST http://localhost:3000/order \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "numeroPedido": "v10089015vdb-01",
    "valorTotal": 10000,
    "dataCriacao": "2023-07-19T12:24:11.5299601+00:00",
    "items": [
      {
        "idItem": "2434",
        "quantidadeItem": 1,
        "valorItem": 1000
      }
    ]
  }'
```

## Transformação de Dados

A API mapeia automaticamente os campos entre formatos:

**Formato API → Formato Banco**
- `numeroPedido` → `orderId`
- `valorTotal` → `value`
- `dataCriacao` → `creationDate`
- `idItem` → `productId`
- `quantidadeItem` → `quantity`
- `valorItem` → `price`

## Schema do Banco de Dados

### Tabela Orders
| Coluna | Tipo | Descrição |
|--------|------|-------------|
| orderId | VARCHAR(50) | ID do pedido (PK) |
| value | DECIMAL(10,2) | Valor total |
| creationDate | TIMESTAMP | Data de criação |

### Tabela Items
| Coluna | Tipo | Descrição |
|--------|------|-------------|
| orderId | VARCHAR(50) | ID do pedido (FK) |
| productId | VARCHAR(50) | ID do produto |
| quantity | INTEGER | Quantidade do item |
| price | DECIMAL(10,2) | Preço unitário |

## Documentação

Acesse a documentação interativa em `http://localhost:3000/api-docs`

## Estrutura do Projeto
```
src/
├── controllers/     # Lógica de negócio
├── models/         # Camada de dados
├── routes/         # Endpoints da API
├── middleware/     # Autenticação
└── database/       # Conexão com banco
```
