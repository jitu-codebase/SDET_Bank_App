import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/name:
 *   patch:
 *     summary: Update customer name
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, firstName, lastName]
 *             properties:
 *               customerId:
 *                 type: string
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *     responses:
 *       200:
 *         description: Name updated successfully
 *       400:
 *         description: Validation error
 */
export async function PATCH(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Service temporarily unavailable.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { customerId, firstName, lastName } = body;

    if (!customerId || !firstName || !lastName) {
      return NextResponse.json(
        { success: false, message: 'Customer ID, first name, and last name are required.' },
        { status: 400 }
      );
    }

    if (firstName.length < 2 || lastName.length < 2) {
      return NextResponse.json(
        { success: false, message: 'Name must be at least 2 characters.' },
        { status: 400 }
      );
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: { firstName, lastName }
    });

    return NextResponse.json({
      success: true,
      message: 'Name updated successfully.',
      customer: {
        id: customer.id,
        firstName: customer.firstName,
        lastName: customer.lastName,
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update name.', error: String(error) },
      { status: 500 }
    );
  }
}
