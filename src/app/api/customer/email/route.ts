import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/email:
 *   post:
 *     summary: Save customer email
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, email]
 *             properties:
 *               customerId:
 *                 type: string
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Email saved successfully
 *       400:
 *         description: Validation error
 *       409:
 *         description: Email already in use
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Service temporarily unavailable. Please try again.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { customerId, email } = body;

    if (!customerId || !email) {
      return NextResponse.json(
        { success: false, message: 'Customer ID and email are required.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Invalid email format.' },
        { status: 400 }
      );
    }

    // Check if email already exists for a different customer
    const existing = await db.customer.findFirst({
      where: { email, NOT: { id: customerId } }
    });

    if (existing) {
      return NextResponse.json(
        { success: false, message: 'This email is already registered with another account.' },
        { status: 409 }
      );
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: { email, onboardingStep: 4 }
    });

    return NextResponse.json({
      success: true,
      message: 'Email saved successfully.',
      customer: { id: customer.id, onboardingStep: customer.onboardingStep }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to save email.', error: String(error) },
      { status: 500 }
    );
  }
}
