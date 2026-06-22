import { NextResponse } from 'next/server';
import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SDET Bank API',
      version: '2.0.0',
      description: 'A comprehensive Indian banking application API designed for SDET automation testing. Includes multi-step onboarding, authentication, banking operations, self-service features, and full CRUD operations for automation practice.',
      contact: {
        name: 'SDET Bank Team',
        email: 'sdet@sdetbank.com',
      },
    },
    servers: [
      {
        url: '/api',
        description: 'SDET Bank API Server',
      },
    ],
    components: {
      securitySchemes: {
        sessionAuth: {
          type: 'apiKey',
          in: 'header',
          name: 'X-Customer-ID',
          description: 'Customer session ID for authentication',
        },
      },
      schemas: {
        CrudItem: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'Unique item ID' },
            name: { type: 'string', description: 'Item name' },
            description: { type: 'string', nullable: true, description: 'Item description' },
            category: { type: 'string', nullable: true, description: 'Item category' },
            price: { type: 'number', description: 'Item price' },
            quantity: { type: 'integer', description: 'Item quantity' },
            status: { type: 'string', enum: ['active', 'inactive', 'archived'], description: 'Item status' },
            tags: { type: 'string', nullable: true, description: 'JSON array of tags' },
            createdAt: { type: 'string', format: 'date-time' },
            updatedAt: { type: 'string', format: 'date-time' },
          },
        },
        CreateItemRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string', description: 'Item name' },
            description: { type: 'string', description: 'Item description' },
            category: { type: 'string', description: 'Item category (e.g., Electronics, Clothing, Food)' },
            price: { type: 'number', description: 'Item price' },
            quantity: { type: 'integer', description: 'Item quantity' },
            status: { type: 'string', enum: ['active', 'inactive', 'archived'], description: 'Item status' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Item tags' },
          },
        },
        UpdateItemRequest: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            category: { type: 'string' },
            price: { type: 'number' },
            quantity: { type: 'integer' },
            status: { type: 'string', enum: ['active', 'inactive', 'archived'] },
            tags: { type: 'array', items: { type: 'string' } },
          },
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            error: { type: 'string' },
            message: { type: 'string' },
          },
        },
      },
    },
    tags: [
      { name: 'Authentication', description: 'Login and registration endpoints' },
      { name: 'Customer Onboarding', description: 'Multi-step customer onboarding process' },
      { name: 'Customer Self-Service', description: 'Customer profile management' },
      { name: 'Banking Operations', description: 'Deposit, withdraw, and transfer operations' },
      { name: 'Account & Transactions', description: 'Account details and transaction history' },
      { name: 'CRUD Items', description: 'Full CRUD operations for automation practice (GET, POST, PATCH, DELETE)' },
      { name: 'Utilities', description: 'Seed data and utility endpoints' },
    ],
  },
  apis: ['./src/app/api/**/route.ts'],
};

export async function GET() {
  try {
    const specs = swaggerJsdoc(options);
    return NextResponse.json(specs);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to generate Swagger specs', details: String(error) },
      { status: 500 }
    );
  }
}
