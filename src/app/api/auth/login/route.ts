import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login customer
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [username, password]
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 *       403:
 *         description: Account not fully set up
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Authentication service unavailable. Please try again.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: 'Username and password are required.' },
        { status: 400 }
      );
    }

    const customer = await db.customer.findFirst({
      where: { username },
      include: { accounts: true }
    });

    if (!customer) {
      return NextResponse.json(
        { success: false, message: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    if (customer.password !== password) {
      return NextResponse.json(
        { success: false, message: 'Invalid username or password.' },
        { status: 401 }
      );
    }

    if (!customer.onboardingComplete) {
      return NextResponse.json({
        success: false,
        message: 'Onboarding incomplete. Please complete your registration.',
        customerId: customer.id,
        onboardingStep: customer.onboardingStep,
        needsOnboarding: true,
      }, { status: 403 });
    }

    const account = customer.accounts[0];

    return NextResponse.json({
      success: true,
      message: 'Login successful.',
      customer: {
        id: customer.id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        dob: customer.dob,
        email: customer.email,
        mobile: customer.mobile,
        username: customer.username,
        pan: customer.pan,
        aadhaar: customer.aadhaar,
        addressLine: customer.addressLine,
        city: customer.city,
        state: customer.state,
        pincode: customer.pincode,
        incomeSource: customer.incomeSource,
        salaryRange: customer.salaryRange,
        investmentInterests: customer.investmentInterests ? JSON.parse(customer.investmentInterests) : [],
        onboardingComplete: customer.onboardingComplete,
        onboardingStep: customer.onboardingStep,
      },
      account: account ? {
        id: account.id,
        accountNumber: account.accountNumber,
        balance: account.balance,
        accountType: account.accountType,
      } : null,
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Login failed.', error: String(error) },
      { status: 500 }
    );
  }
}
