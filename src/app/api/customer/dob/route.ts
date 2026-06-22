import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/dob:
 *   patch:
 *     summary: Update customer date of birth
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, dob]
 *             properties:
 *               customerId:
 *                 type: string
 *               dob:
 *                 type: string
 *     responses:
 *       200:
 *         description: DOB updated successfully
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
    const { customerId, dob } = body;

    if (!customerId || !dob) {
      return NextResponse.json(
        { success: false, message: 'Customer ID and date of birth are required.' },
        { status: 400 }
      );
    }

    const dobDate = new Date(dob);
    const today = new Date();
    const age = today.getFullYear() - dobDate.getFullYear();

    if (age < 18) {
      return NextResponse.json(
        { success: false, message: 'Customer must be at least 18 years old.' },
        { status: 400 }
      );
    }

    if (age > 120) {
      return NextResponse.json(
        { success: false, message: 'Invalid date of birth.' },
        { status: 400 }
      );
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: { dob }
    });

    return NextResponse.json({
      success: true,
      message: 'Date of birth updated successfully.',
      customer: { id: customer.id, dob: customer.dob }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update date of birth.', error: String(error) },
      { status: 500 }
    );
  }
}
