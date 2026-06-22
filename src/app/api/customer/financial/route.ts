import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/financial:
 *   post:
 *     summary: Save customer financial details
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, incomeSource, salaryRange]
 *             properties:
 *               customerId:
 *                 type: string
 *               incomeSource:
 *                 type: string
 *               salaryRange:
 *                 type: string
 *               investmentInterests:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Financial details saved successfully
 *       400:
 *         description: Validation error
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
    const { customerId, incomeSource, salaryRange, investmentInterests } = body;

    if (!customerId || !incomeSource || !salaryRange) {
      return NextResponse.json(
        { success: false, message: 'Customer ID, income source, and salary range are required.' },
        { status: 400 }
      );
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: {
        incomeSource,
        salaryRange,
        investmentInterests: investmentInterests ? JSON.stringify(investmentInterests) : null,
        onboardingStep: 8,
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Financial details saved successfully.',
      customer: { id: customer.id, onboardingStep: customer.onboardingStep }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to save financial details.', error: String(error) },
      { status: 500 }
    );
  }
}
