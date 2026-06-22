import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'Customer ID is required.' }, { status: 400 });
    }

    const customer = await db.customer.findUnique({
      where: { id },
      include: { accounts: true }
    });

    if (!customer) {
      return NextResponse.json({ success: false, message: 'Customer not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      customer: {
        id: customer.id,
        firstName: customer.firstName,
        lastName: customer.lastName,
        dob: customer.dob,
        email: customer.email,
        mobile: customer.mobile,
        pan: customer.pan,
        aadhaar: customer.aadhaar,
        addressLine: customer.addressLine,
        city: customer.city,
        state: customer.state,
        pincode: customer.pincode,
        incomeSource: customer.incomeSource,
        salaryRange: customer.salaryRange,
        investmentInterests: customer.investmentInterests ? JSON.parse(customer.investmentInterests) : [],
        username: customer.username,
        onboardingComplete: customer.onboardingComplete,
        onboardingStep: customer.onboardingStep,
        createdAt: customer.createdAt,
        accounts: customer.accounts.map(a => ({
          id: a.id,
          accountNumber: a.accountNumber,
          balance: a.balance,
          accountType: a.accountType,
          status: a.status,
        })),
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch customer.', error: String(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'Customer ID is required.' }, { status: 400 });
    }

    const customer = await db.customer.findUnique({ where: { id } });
    if (!customer) {
      return NextResponse.json({ success: false, message: 'Customer not found.' }, { status: 404 });
    }

    await db.transaction.deleteMany({ where: { account: { customerId: id } } });
    await db.account.deleteMany({ where: { customerId: id } });
    await db.customer.delete({ where: { id } });

    return NextResponse.json({ success: true, message: 'Customer and all related records deleted successfully.' });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to delete customer.', error: String(error) },
      { status: 500 }
    );
  }
}
