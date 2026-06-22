import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

function generateAccountNumber(): string {
  const prefix = '1001';
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return prefix + random;
}

/**
 * @swagger
 * /api/account/create:
 *   post:
 *     summary: Create bank account for customer
 *     tags: [Account]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId]
 *             properties:
 *               customerId:
 *                 type: string
 *               accountType:
 *                 type: string
 *                 default: SAVINGS
 *     responses:
 *       201:
 *         description: Account created successfully
 *       400:
 *         description: Validation error
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Account creation service unavailable. Please try again.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { customerId, accountType = 'SAVINGS' } = body;

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: 'Customer ID is required.' },
        { status: 400 }
      );
    }

    const customer = await db.customer.findUnique({ where: { id: customerId } });

    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Customer not found.' },
        { status: 404 }
      );
    }

    // Mark onboarding as complete
    await db.customer.update({
      where: { id: customerId },
      data: { onboardingComplete: true, onboardingStep: 9 }
    });

    // Generate unique account number
    let accountNumber = generateAccountNumber();
    let existingAccount = await db.account.findUnique({ where: { accountNumber } });
    while (existingAccount) {
      accountNumber = generateAccountNumber();
      existingAccount = await db.account.findUnique({ where: { accountNumber } });
    }

    const account = await db.account.create({
      data: {
        accountNumber,
        customerId,
        accountType,
        balance: 0,
        status: 'ACTIVE',
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Account created successfully!',
      account: {
        id: account.id,
        accountNumber: account.accountNumber,
        balance: account.balance,
        accountType: account.accountType,
        status: account.status,
        createdAt: account.createdAt,
      }
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to create account.', error: String(error) },
      { status: 500 }
    );
  }
}
