import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/search:
 *   post:
 *     summary: Create a draft customer record (start of onboarding)
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [firstName, lastName, dob]
 *             properties:
 *               firstName:
 *                 type: string
 *               lastName:
 *                 type: string
 *               dob:
 *                 type: string
 *     responses:
 *       201:
 *         description: Draft customer created
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { firstName, lastName, dob } = body;

    if (!firstName || !lastName || !dob) {
      return NextResponse.json(
        { success: false, message: 'First name, last name, and date of birth are required.' },
        { status: 400 }
      );
    }

    // Create a draft customer with placeholder email/mobile/username
    const timestamp = Date.now();
    const customer = await db.customer.create({
      data: {
        firstName,
        lastName,
        dob,
        email: `draft_${timestamp}@placeholder.com`,
        mobile: `0000${timestamp}`.slice(-10),
        username: `draft_${timestamp}`,
        password: 'PENDING',
        onboardingStep: 2,
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Draft customer created. Continue with onboarding.',
      customer: {
        id: customer.id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        dob: customer.dob,
        onboardingStep: customer.onboardingStep,
      }
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to create customer draft.', error: String(error) },
      { status: 500 }
    );
  }
}
