import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure, generateOtp } from '@/lib/helpers';
import { db } from '@/lib/db';

/**
 * @swagger
 * /api/customer/mobile:
 *   post:
 *     summary: Save customer mobile and send OTP
 *     tags: [Customer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               customerId:
 *                 type: string
 *               mobile:
 *                 type: string
 *               otp:
 *                 type: string
 *               action:
 *                 type: string
 *                 enum: [send, verify]
 *     responses:
 *       200:
 *         description: Mobile/OTP processed successfully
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
    const { customerId, mobile, otp, action } = body;

    if (action === 'send') {
      // Send OTP flow
      if (!customerId || !mobile) {
        return NextResponse.json(
          { success: false, message: 'Customer ID and mobile number are required.' },
          { status: 400 }
        );
      }

      const mobileRegex = /^[6-9]\d{9}$/;
      if (!mobileRegex.test(mobile)) {
        return NextResponse.json(
          { success: false, message: 'Invalid Indian mobile number. Must start with 6-9 and be 10 digits.' },
          { status: 400 }
        );
      }

      // Check if mobile already exists
      const existing = await db.customer.findFirst({
        where: { mobile, NOT: { id: customerId } }
      });

      if (existing) {
        return NextResponse.json(
          { success: false, message: 'This mobile number is already registered with another account.' },
          { status: 409 }
        );
      }

      // Generate and store OTP
      const generatedOtp = generateOtp();
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 min expiry

      await db.otpVerification.deleteMany({ where: { mobile } });
      await db.otpVerification.create({
        data: { mobile, otp: generatedOtp, expiresAt }
      });

      // Update customer mobile temporarily
      await db.customer.update({
        where: { id: customerId },
        data: { mobile }
      });

      return NextResponse.json({
        success: true,
        message: `OTP sent to ${mobile}. (Simulated OTP: ${generatedOtp})`,
        otp: generatedOtp, // Exposed for testing purposes
      });
    }

    if (action === 'verify') {
      // Verify OTP flow
      if (!mobile || !otp) {
        return NextResponse.json(
          { success: false, message: 'Mobile number and OTP are required.' },
          { status: 400 }
        );
      }

      const otpRecord = await db.otpVerification.findFirst({
        where: { mobile, otp, verified: false, expiresAt: { gt: new Date() } }
      });

      if (!otpRecord) {
        return NextResponse.json(
          { success: false, message: 'Invalid or expired OTP.' },
          { status: 400 }
        );
      }

      // Mark OTP as verified
      await db.otpVerification.update({
        where: { id: otpRecord.id },
        data: { verified: true }
      });

      // Update customer step
      const customer = await db.customer.update({
        where: { id: customerId },
        data: { onboardingStep: 5 }
      });

      return NextResponse.json({
        success: true,
        message: 'Mobile number verified successfully.',
        customer: { id: customer.id, onboardingStep: customer.onboardingStep }
      });
    }

    return NextResponse.json(
      { success: false, message: 'Invalid action. Use "send" or "verify".' },
      { status: 400 }
    );
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to process mobile/OTP.', error: String(error) },
      { status: 500 }
    );
  }
}
