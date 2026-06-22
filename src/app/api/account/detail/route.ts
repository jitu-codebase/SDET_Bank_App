import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const id = req.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ success: false, message: 'Account ID is required.' }, { status: 400 });
    }

    const account = await db.account.findUnique({
      where: { id },
      include: { customer: true }
    });

    if (!account) {
      return NextResponse.json({ success: false, message: 'Account not found.' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      account: {
        id: account.id,
        accountNumber: account.accountNumber,
        balance: account.balance,
        accountType: account.accountType,
        status: account.status,
        createdAt: account.createdAt,
        customer: {
          id: account.customer.id,
          firstName: account.customer.firstName,
          lastName: account.customer.lastName,
        }
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch account.', error: String(error) },
      { status: 500 }
    );
  }
}
