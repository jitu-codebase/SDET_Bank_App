import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Simulate delay and random failures for SDET testing
async function simulateDelay() {
  const delay = Math.floor(Math.random() * 1500) + 500;
  await new Promise(resolve => setTimeout(resolve, delay));
}

function shouldSimulateFailure(): boolean {
  return Math.random() < 0.1; // 10% failure rate
}

/**
 * @swagger
 * /crud/items:
 *   get:
 *     summary: Get all items
 *     description: Retrieve a list of all CRUD items with optional filtering, searching, and pagination
 *     tags: [CRUD Items]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search term for name or description
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *         description: Filter by category
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive, archived]
 *         description: Filter by status
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [name, price, quantity, createdAt]
 *           default: createdAt
 *         description: Sort field
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum: [asc, desc]
 *           default: desc
 *         description: Sort order
 *     responses:
 *       200:
 *         description: List of items retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 items:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/CrudItem'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     page:
 *                       type: integer
 *                     limit:
 *                       type: integer
 *                     total:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *       500:
 *         description: Server error (simulated)
 */
export async function GET(request: NextRequest) {
  await simulateDelay();
  if (shouldSimulateFailure()) {
    return NextResponse.json({ error: 'Simulated server error', message: 'Random failure for SDET testing' }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const status = searchParams.get('status') || '';
    const sortBy = searchParams.get('sortBy') || 'createdAt';
    const sortOrder = searchParams.get('sortOrder') || 'desc';

    // Build where clause
    const where: Parameters<typeof prisma.crudItem.findMany>[0]['where'] = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
      ];
    }
    if (category) where.category = category;
    if (status) where.status = status;

    const total = await prisma.crudItem.count({ where });
    const items = await prisma.crudItem.findMany({
      where,
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch items', details: String(error) }, { status: 500 });
  }
}

/**
 * @swagger
 * /crud/items:
 *   post:
 *     summary: Create a new item
 *     description: Create a new CRUD item with the provided data
 *     tags: [CRUD Items]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *             properties:
 *               name:
 *                 type: string
 *                 description: Item name
 *               description:
 *                 type: string
 *                 description: Item description
 *               category:
 *                 type: string
 *                 description: Item category
 *               price:
 *                 type: number
 *                 description: Item price
 *               quantity:
 *                 type: integer
 *                 description: Item quantity
 *               status:
 *                 type: string
 *                 enum: [active, inactive, archived]
 *                 description: Item status
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *                 description: Item tags
 *     responses:
 *       201:
 *         description: Item created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 item:
 *                   $ref: '#/components/schemas/CrudItem'
 *                 message:
 *                   type: string
 *       400:
 *         description: Validation error
 *       500:
 *         description: Server error (simulated)
 */
export async function POST(request: NextRequest) {
  await simulateDelay();
  if (shouldSimulateFailure()) {
    return NextResponse.json({ error: 'Simulated server error', message: 'Random failure for SDET testing' }, { status: 500 });
  }

  try {
    const body = await request.json();
    const { name, description, category, price, quantity, status, tags } = body;

    if (!name || name.trim().length === 0) {
      return NextResponse.json({ error: 'Validation error', message: 'Name is required' }, { status: 400 });
    }

    const item = await prisma.crudItem.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        category: category?.trim() || null,
        price: parseFloat(price) || 0,
        quantity: parseInt(quantity) || 0,
        status: status || 'active',
        tags: tags ? JSON.stringify(tags) : null,
      },
    });

    return NextResponse.json({ item, message: 'Item created successfully' }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create item', details: String(error) }, { status: 500 });
  }
}

/**
 * @swagger
 * /crud/items:
 *   patch:
 *     summary: Update an existing item
 *     description: Update a CRUD item by ID with the provided data
 *     tags: [CRUD Items]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The item ID to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               description:
 *                 type: string
 *               category:
 *                 type: string
 *               price:
 *                 type: number
 *               quantity:
 *                 type: integer
 *               status:
 *                 type: string
 *                 enum: [active, inactive, archived]
 *               tags:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Item updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 item:
 *                   $ref: '#/components/schemas/CrudItem'
 *                 message:
 *                   type: string
 *       400:
 *         description: Validation error
 *       404:
 *         description: Item not found
 *       500:
 *         description: Server error (simulated)
 */
export async function PATCH(request: NextRequest) {
  await simulateDelay();
  if (shouldSimulateFailure()) {
    return NextResponse.json({ error: 'Simulated server error', message: 'Random failure for SDET testing' }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Validation error', message: 'Item ID is required (query param ?id=)' }, { status: 400 });
    }

    const existing = await prisma.crudItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Not found', message: `Item with id '${id}' not found` }, { status: 404 });
    }

    const body = await request.json();
    const data: Record<string, unknown> = {};

    if (body.name !== undefined) data.name = body.name.trim();
    if (body.description !== undefined) data.description = body.description?.trim() || null;
    if (body.category !== undefined) data.category = body.category?.trim() || null;
    if (body.price !== undefined) data.price = parseFloat(body.price) || 0;
    if (body.quantity !== undefined) data.quantity = parseInt(body.quantity) || 0;
    if (body.status !== undefined) data.status = body.status;
    if (body.tags !== undefined) data.tags = JSON.stringify(body.tags);

    const item = await prisma.crudItem.update({
      where: { id },
      data,
    });

    return NextResponse.json({ item, message: 'Item updated successfully' });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to update item', details: String(error) }, { status: 500 });
  }
}

/**
 * @swagger
 * /crud/items:
 *   delete:
 *     summary: Delete an item
 *     description: Delete a CRUD item by ID
 *     tags: [CRUD Items]
 *     parameters:
 *       - in: query
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The item ID to delete
 *     responses:
 *       200:
 *         description: Item deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                 deletedItem:
 *                   $ref: '#/components/schemas/CrudItem'
 *       400:
 *         description: Validation error
 *       404:
 *         description: Item not found
 *       500:
 *         description: Server error (simulated)
 */
export async function DELETE(request: NextRequest) {
  await simulateDelay();
  if (shouldSimulateFailure()) {
    return NextResponse.json({ error: 'Simulated server error', message: 'Random failure for SDET testing' }, { status: 500 });
  }

  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Validation error', message: 'Item ID is required (query param ?id=)' }, { status: 400 });
    }

    const existing = await prisma.crudItem.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Not found', message: `Item with id '${id}' not found` }, { status: 404 });
    }

    const deletedItem = await prisma.crudItem.delete({ where: { id } });

    return NextResponse.json({ message: 'Item deleted successfully', deletedItem });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to delete item', details: String(error) }, { status: 500 });
  }
}
