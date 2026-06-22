import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure, isValidPincode } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/address:
 *   post:
 *     summary: Save customer address details (onboarding)
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [customerId, addressLine, city, state, pincode]
 *             properties:
 *               customerId:
 *                 type: string
 *               addressLine:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               pincode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Address saved successfully
 *       400:
 *         description: Validation error
 *   patch:
 *     summary: Update customer address (self-service)
 *     tags: [Customer]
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
 *               addressLine:
 *                 type: string
 *               city:
 *                 type: string
 *               state:
 *                 type: string
 *               pincode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Address updated successfully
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
    const { customerId, addressLine, city, state, pincode } = body;

    if (!customerId || !addressLine || !city || !state || !pincode) {
      return NextResponse.json(
        { success: false, message: 'All address fields are required.' },
        { status: 400 }
      );
    }

    if (!isValidPincode(pincode)) {
      return NextResponse.json(
        { success: false, message: 'Invalid PIN code. Must be a valid 6-digit Indian PIN code.' },
        { status: 400 }
      );
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: {
        addressLine,
        city,
        state,
        pincode,
        onboardingStep: 3,
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Address saved successfully.',
      customer: {
        id: customer.id,
        onboardingStep: customer.onboardingStep,
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to save address.', error: String(error) },
      { status: 500 }
    );
  }
}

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
    const { customerId, addressLine, city, state, pincode } = body;

    if (!customerId) {
      return NextResponse.json(
        { success: false, message: 'Customer ID is required.' },
        { status: 400 }
      );
    }

    const updateData: Record<string, string> = {};
    if (addressLine) updateData.addressLine = addressLine;
    if (city) updateData.city = city;
    if (state) updateData.state = state;
    if (pincode) {
      if (!isValidPincode(pincode)) {
        return NextResponse.json(
          { success: false, message: 'Invalid PIN code.' },
          { status: 400 }
        );
      }
      updateData.pincode = pincode;
    }

    const customer = await db.customer.update({
      where: { id: customerId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      message: 'Address updated successfully.',
      customer: {
        id: customer.id,
        addressLine: customer.addressLine,
        city: customer.city,
        state: customer.state,
        pincode: customer.pincode,
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to update address.', error: String(error) },
      { status: 500 }
    );
  }
}
