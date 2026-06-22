import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure, isValidPAN, isValidAadhaar } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/kyc:
 *   post:
 *     summary: Save customer KYC details
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, pan, aadhaar]
 *             properties:
 *               customerId:
 *                 type: string
 *               pan:
 *                 type: string
 *               aadhaar:
 *                 type: string
 *               panFileUrl:
 *                 type: string
 *     responses:
 *       200:
 *         description: KYC details saved successfully
 *       400:
 *         description: Validation error
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'KYC verification service unavailable. Please try again.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { customerId, pan, aadhaar, panFileUrl } = body;

    if (!customerId || !pan || !aadhaar) {
      return NextResponse.json(
        { success: false, message: 'Customer ID, PAN, and Aadhaar are required.' },
        { status: 400 }
      );
    }

    if (!isValidPAN(pan.toUpperCase())) {
      return NextResponse.json(
        { success: false, message: 'Invalid PAN number format. Expected: ABCDE1234F' },
        { status: 400 }
      );
    }

    if (!isValidAadhaar(aadhaar)) {
      return NextResponse.json(
        { success: false, message: 'Invalid Aadhaar number. Must be 12 digits.' },
        { status: 400 }
      );
    }

    // Check if PAN already exists
    const existingPan = await db.customer.findFirst({
      where: { pan: pan.toUpperCase(), NOT: { id: customerId } }
    });

    if (existingPan) {
      return NextResponse.json(
        { success: false, message: 'This PAN number is already registered with another account.' },
        { status: 409 }
      );
    }

    // Check if Aadhaar already exists
    const existingAadhaar = await db.customer.findFirst({
      where: { aadhaar, NOT: { id: customerId } }
    });

    if (existingAadhaar) {
      return NextResponse.json(
        { success: false, message: 'This Aadhaar number is already registered with another account.' },
        { status: 409 }
      );
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: {
        pan: pan.toUpperCase(),
        aadhaar,
        panFileUrl: panFileUrl || null,
        onboardingStep: 7,
      }
    });

    return NextResponse.json({
      success: true,
      message: 'KYC details saved successfully.',
      customer: { id: customer.id, onboardingStep: customer.onboardingStep }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to save KYC details.', error: String(error) },
      { status: 500 }
    );
  }
}
