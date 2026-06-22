import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

export async function GET(req: NextRequest) {
  try {
    const accountId = req.nextUrl.searchParams.get('accountId');
    if (!accountId) {
      return NextResponse.json({ success: false, message: 'Account ID is required.' }, { status: 400 });
    }

    const page = parseInt(req.nextUrl.searchParams.get('page') || '1');
    const limit = parseInt(req.nextUrl.searchParams.get('limit') || '10');
    const skip = (page - 1) * limit;

    const [transactions, total] = await Promise.all([
      db.transaction.findMany({
        where: { accountId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      db.transaction.count({
        where: { accountId }
      })
    ]);

    return NextResponse.json({
      success: true,
      transactions: transactions.map(t => ({
        id: t.id,
        txnId: t.txnId,
        type: t.type,
        amount: t.amount,
        status: t.status,
        description: t.description,
        toAccountId: t.toAccountId,
        createdAt: t.createdAt,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to fetch transactions.', error: String(error) },
      { status: 500 }
    );
  }
}
