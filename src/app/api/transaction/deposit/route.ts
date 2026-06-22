import { NextRequest, NextResponse } from 'next/server';
import { simulateDelay, shouldSimulateFailure } from '@/lib/helpers';
import { db } from '@/lib/db';

function generateTxnId(): string {
  const prefix = 'TXN';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return prefix + timestamp + random;
}

/**
 * @swagger
 * /api/transaction/deposit:
 *   post:
 *     summary: Deposit money into account
 *     tags: [Transaction]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [accountId, amount]
 *             properties:
 *               accountId:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Deposit successful
 *       400:
 *         description: Validation error
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Transaction service unavailable. Please try again.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { accountId, amount, description } = body;

    if (!accountId || !amount) {
      return NextResponse.json(
        { success: false, message: 'Account ID and amount are required.' },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Amount must be greater than zero.' },
        { status: 400 }
      );
    }

    if (amount > 1000000) {
      return NextResponse.json(
        { success: false, message: 'Maximum deposit amount is ₹10,00,000 per transaction.' },
        { status: 400 }
      );
    }

    const account = await db.account.findUnique({ where: { id: accountId } });

    if (!account) {
      return NextResponse.json(
        { success: false, message: 'Account not found.' },
        { status: 404 }
      );
    }

    if (account.status !== 'ACTIVE') {
      return NextResponse.json(
        { success: false, message: 'Account is not active.' },
        { status: 400 }
      );
    }

    const txnId = generateTxnId();
    const newBalance = account.balance + amount;

    const [transaction] = await db.$transaction([
      db.transaction.create({
        data: {
          txnId,
          accountId,
          type: 'deposit',
          amount,
          status: 'SUCCESS',
          description: description || 'Cash Deposit',
        }
      }),
      db.account.update({
        where: { id: accountId },
        data: { balance: newBalance }
      })
    ]);

    return NextResponse.json({
      success: true,
      message: `₹${amount.toLocaleString('en-IN')} deposited successfully.`,
      transaction: {
        txnId: transaction.txnId,
        type: transaction.type,
        amount: transaction.amount,
        status: transaction.status,
        newBalance,
        createdAt: transaction.createdAt,
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Deposit failed.', error: String(error) },
      { status: 500 }
    );
  }
}
