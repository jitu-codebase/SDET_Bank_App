import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';

/**
 * @swagger
 * /api/customer/dedupe-check:
 *   post:
 *     summary: Check for duplicate customer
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
 *       200:
 *         description: Dedupe check result
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Simulated server error
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Service temporarily unavailable. Please try again.' },
      { status: 500 }
    );
  }

  try {
    const body = await req.json();
    const { firstName, lastName, dob } = body;

    if (!firstName || !lastName || !dob) {
      return NextResponse.json(
        { success: false, message: 'First name, last name, and date of birth are required.' },
        { status: 400 }
      );
    }

    const existing = await db.customer.findFirst({
      where: {
        firstName,
        lastName,
        dob,
      }
    });

    if (existing) {
      return NextResponse.json({
        success: false,
        isDuplicate: true,
        message: 'Customer already exists. Please login.',
        existingCustomerId: existing.id,
      }, { status: 200 });
    }

    return NextResponse.json({
      success: true,
      isDuplicate: false,
      message: 'No duplicate found. Proceed with registration.',
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Internal server error', error: String(error) },
      { status: 500 }
    );
  }
}
