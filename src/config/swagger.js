const swaggerJsdoc = require('swagger-jsdoc');
const config = require('../config');

const options = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'QA Bank API',
      version: '1.0.0',
      description: `
Educational REST API simulating a Brazilian Digital Bank for QA Engineers.

**Purpose:** Practice API testing and automation with Robot Framework, Postman, Playwright, Cypress, Karate, Rest Assured, and contract testing.

**Note:** This is NOT a real banking API. All operations are simulated internally for educational purposes.
      `,
      contact: {
        name: 'QA Bank API',
        url: 'https://github.com/qa-bank-api/qa-bank-api',
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT',
      },
    },
    servers: [
      { url: `http://localhost:${config.port}`, description: 'Local development' },
      { url: 'http://localhost:3000', description: 'Docker' },
    ],
    tags: [
      { name: 'Authentication', description: 'User registration, login, and token management' },
      { name: 'Accounts', description: 'Account balance and limits' },
      { name: 'PIX', description: 'PIX transfers' },
      { name: 'PIX Keys', description: 'PIX key management' },
      { name: 'Statement', description: 'Account statements' },
      { name: 'Cards', description: 'Card management' },
      { name: 'Notifications', description: 'User notifications' },
      { name: 'Admin', description: 'Administrative operations (RBAC protected)' },
      { name: 'QA Mode', description: 'Testing utilities (QA_MODE=true only)' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      parameters: {
        CorrelationId: {
          in: 'header',
          name: 'X-Correlation-ID',
          schema: { type: 'string', format: 'uuid' },
          description: 'Request correlation ID for tracing',
        },
        IdempotencyKey: {
          in: 'header',
          name: 'Idempotency-Key',
          schema: { type: 'string' },
          description: 'Unique key to prevent duplicate transactions',
        },
        DeviceId: {
          in: 'header',
          name: 'X-Device-ID',
          schema: { type: 'string' },
          description: 'Device identifier for security',
        },
      },
      schemas: {
        RegisterRequest: {
          type: 'object',
          required: ['email', 'password', 'fullName', 'cpf'],
          properties: {
            email: { type: 'string', format: 'email', example: 'maria.silva@qabank.com' },
            password: { type: 'string', minLength: 8, example: 'Senha@123' },
            fullName: { type: 'string', example: 'Maria Silva' },
            cpf: { type: 'string', example: '52998224725' },
            phone: { type: 'string', example: '11999887766' },
          },
        },
        LoginRequest: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email' },
            password: { type: 'string' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/UserProfile' },
            accessToken: { type: 'string' },
            refreshToken: { type: 'string' },
            tokenType: { type: 'string', example: 'Bearer' },
            expiresIn: { type: 'string', example: '1h' },
            mfaToken: { type: 'string', example: '123456' },
            mfaExpiresIn: { type: 'string', example: '60s' },
          },
        },
        UserProfile: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            email: { type: 'string' },
            fullName: { type: 'string' },
            cpf: { type: 'string', example: '***.982.247-**' },
            phone: { type: 'string' },
            role: { type: 'string', enum: ['CUSTOMER', 'SUPERVISOR', 'ANALYST', 'ADMIN'] },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        CustomerAccount: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            accountNumber: { type: 'string', example: '12345-678901' },
            branch: { type: 'string', example: '0001' },
            balance: { type: 'number', example: 15000 },
            dailyLimit: { type: 'number', example: 5000 },
            status: { type: 'string', enum: ['ACTIVE', 'BLOCKED'] },
            currency: { type: 'string', example: 'BRL' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        AdminAccountList: {
          type: 'object',
          properties: {
            data: {
              type: 'array',
              items: {
                allOf: [
                  { $ref: '#/components/schemas/CustomerAccount' },
                  {
                    type: 'object',
                    properties: {
                      holder: {
                        type: 'object',
                        properties: {
                          id: { type: 'string' },
                          fullName: { type: 'string' },
                          email: { type: 'string', example: 'm***a@qabank.com' },
                          cpf: { type: 'string', example: '***.982.247-**' },
                          phone: { type: 'string', example: '*****7766' },
                        },
                      },
                    },
                  },
                ],
              },
            },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                pageSize: { type: 'integer' },
                total: { type: 'integer' },
                totalPages: { type: 'integer' },
              },
            },
          },
        },
        BalanceResponse: {
          type: 'object',
          properties: {
            accountId: { type: 'string' },
            accountNumber: { type: 'string', example: '12345-678901' },
            branch: { type: 'string', example: '0001' },
            balance: { type: 'number', example: 15000 },
            currency: { type: 'string', example: 'BRL' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        PixTransferRequest: {
          type: 'object',
          required: ['pixKey', 'amount', 'mfaToken'],
          properties: {
            pixKey: { type: 'string', example: 'joao.santos@qabank.com' },
            amount: { type: 'number', example: 150.75 },
            description: { type: 'string', example: 'Pagamento almoço' },
            mfaToken: { type: 'string', example: '123456' },
          },
        },
        PixConfirmRequest: {
          type: 'object',
          required: ['transactionId', 'mfaToken'],
          properties: {
            transactionId: { type: 'string', example: 'TXN-20260715-000001' },
            mfaToken: { type: 'string', example: '123456' },
          },
        },
        PixTransferResponse: {
          type: 'object',
          properties: {
            id: { type: 'string' },
            transactionId: { type: 'string', example: 'TXN-20260715-000001' },
            endToEndId: { type: 'string', example: 'E182361232026071512345678901234' },
            status: { type: 'string', enum: ['PENDING', 'SUCCESS', 'FAILED'] },
            amount: { type: 'number', example: 150.75 },
            currency: { type: 'string', example: 'BRL' },
            sender: { type: 'object' },
            receiver: { type: 'object' },
            authorizationCode: { type: 'string', example: '845923' },
            receiptAvailable: { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
            confirmedAt: { type: 'string', format: 'date-time' },
          },
        },
        PixKeyRequest: {
          type: 'object',
          required: ['keyType', 'keyValue'],
          properties: {
            keyType: { type: 'string', enum: ['CPF', 'EMAIL', 'PHONE', 'RANDOM'] },
            keyValue: { type: 'string' },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            timestamp: { type: 'string', format: 'date-time' },
            path: { type: 'string' },
            status: { type: 'integer' },
            error: { type: 'string' },
            code: {
              type: 'string',
              enum: [
                'INSUFFICIENT_FUNDS',
                'ACCOUNT_BLOCKED',
                'TOKEN_EXPIRED',
                'INVALID_TOKEN',
                'INVALID_PIX_KEY',
                'LIMIT_EXCEEDED',
                'DUPLICATE_TRANSACTION',
                'UNAUTHORIZED_DEVICE',
                'INVALID_ACCOUNT',
                'ACCOUNT_NOT_FOUND',
                'USER_NOT_FOUND',
                'ACCESS_DENIED',
                'INSUFFICIENT_ROLE',
                'PIX_KEY_ALREADY_EXISTS',
                'PIX_KEY_NOT_FOUND',
                'VALIDATION_ERROR',
              ],
            },
            message: { type: 'string' },
            traceId: { type: 'string', format: 'uuid' },
            details: { type: 'array', items: { type: 'object' } },
          },
          example: {
            timestamp: '2026-07-15T12:00:00.000Z',
            path: '/pix/transfer',
            status: 400,
            error: 'Business Rule',
            code: 'INSUFFICIENT_FUNDS',
            message: 'Insufficient balance.',
            traceId: 'd76f7bbf-3e3b-4d4f-95f2-8a1b2c3d4e5f',
          },
        },
      },
      responses: {
        ValidationError: {
          description: 'Validation failed',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        UnauthorizedError: {
          description: 'Authentication failed',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        NotFoundError: {
          description: 'Resource not found',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        ConflictError: {
          description: 'Conflict',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
            },
          },
        },
        ForbiddenError: {
          description: 'Authorization failed — insufficient role or access denied',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                accessDenied: {
                  value: {
                    timestamp: '2026-07-15T12:00:00.000Z',
                    path: '/accounts/other-id',
                    status: 403,
                    error: 'Forbidden',
                    code: 'ACCESS_DENIED',
                    message: 'You are not allowed to access this resource.',
                    traceId: 'd76f7bbf-3e3b-4d4f-95f2-8a1b2c3d4e5f',
                  },
                },
                insufficientRole: {
                  value: {
                    timestamp: '2026-07-15T12:00:00.000Z',
                    path: '/admin/accounts',
                    status: 403,
                    error: 'Forbidden',
                    code: 'INSUFFICIENT_ROLE',
                    message: 'Your role does not have permission to perform this action.',
                    traceId: 'd76f7bbf-3e3b-4d4f-95f2-8a1b2c3d4e5f',
                  },
                },
              },
            },
          },
        },
        BusinessError: {
          description: 'Business rule violation',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ErrorResponse' },
              examples: {
                insufficientFunds: {
                  value: {
                    timestamp: '2026-07-15T12:00:00.000Z',
                    path: '/pix/transfer',
                    status: 400,
                    error: 'Business Rule',
                    code: 'INSUFFICIENT_FUNDS',
                    message: 'Insufficient balance.',
                    traceId: 'd76f7bbf-3e3b-4d4f-95f2-8a1b2c3d4e5f',
                  },
                },
                limitExceeded: {
                  value: {
                    code: 'LIMIT_EXCEEDED',
                    message: 'Daily transfer limit exceeded.',
                  },
                },
              },
            },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.js'],
};

const swaggerSpec = swaggerJsdoc(options);

module.exports = swaggerSpec;
