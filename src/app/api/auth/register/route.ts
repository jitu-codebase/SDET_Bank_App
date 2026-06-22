import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register customer credentials (Step 5 of onboarding)
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, username, password]
 *             properties:
 *               customerId:
 *                 type: string
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Registration successful
 *       400:
 *         description: Validation error
 *       409:
 *         description: Username already taken
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Registration service unavailable. Please try again.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { customerId, username, password } = body;

    if (!customerId || !username || !password) {
      return NextResponse.json(
        { success: false, message: 'Customer ID, username, and password are required.' },
        { status: 400 }
      );
    }

    if (username.length < 4) {
      return NextResponse.json(
        { success: false, message: 'Username must be at least 4 characters.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    // Check if username already taken
    const existingUser = await db.customer.findFirst({
      where: { username, NOT: { id: customerId } }
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, message: 'Username is already taken. Please choose another.' },
        { status: 409 }
      );
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: { username, password, onboardingStep: 6 }
    });

    return NextResponse.json({
      success: true,
      message: 'Registration successful.',
      customer: { id: customer.id, username: customer.username, onboardingStep: customer.onboardingStep }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Registration failed.', error: String(error) },
      { status: 500 }
    );
  }
}
