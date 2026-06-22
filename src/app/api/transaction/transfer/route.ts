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
 * /api/transaction/transfer:
 *   post:
 *     summary: Transfer money between accounts
 *     tags: [Transaction]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [fromAccountId, toAccountNumber, amount]
 *             properties:
 *               fromAccountId:
 *                 type: string
 *               toAccountNumber:
 *                 type: string
 *               amount:
 *                 type: number
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Transfer successful
 *       400:
 *         description: Validation error or insufficient funds
 */
export async function POST(req: NextRequest) {
  await simulateDelay();

  if (shouldSimulateFailure()) {
    return NextResponse.json(
      { success: false, message: 'Transfer service unavailable. Please try again.' },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const { fromAccountId, toAccountNumber, amount, description } = body;

    if (!fromAccountId || !toAccountNumber || !amount) {
      return NextResponse.json(
        { success: false, message: 'From account, to account number, and amount are required.' },
        { status: 400 }
      );
    }

    if (amount <= 0) {
      return NextResponse.json(
        { success: false, message: 'Amount must be greater than zero.' },
        { status: 400 }
      );
    }

    if (amount > 500000) {
      return NextResponse.json(
        { success: false, message: 'Maximum transfer amount is ₹5,00,000 per transaction.' },
        { status: 400 }
      );
    }

    const fromAccount = await db.account.findUnique({ where: { id: fromAccountId } });

    if (!fromAccount) {
      return NextResponse.json(
        { success: false, message: 'Source account not found.' },
        { status: 404 }
      );
    }

    if (fromAccount.status !== 'ACTIVE') {
      return NextResponse.json(
        { success: false, message: 'Source account is not active.' },
        { status: 400 }
      );
    }

    const toAccount = await db.account.findUnique({ where: { accountNumber: toAccountNumber } });

    if (!toAccount) {
      return NextResponse.json(
        { success: false, message: 'Beneficiary account not found. Please check the account number.' },
        { status: 404 }
      );
    }

    if (toAccount.status !== 'ACTIVE') {
      return NextResponse.json(
        { success: false, message: 'Beneficiary account is not active.' },
        { status: 400 }
      );
    }

    if (fromAccount.id === toAccount.id) {
      return NextResponse.json(
        { success: false, message: 'Cannot transfer to the same account.' },
        { status: 400 }
      );
    }

    if (fromAccount.balance < amount) {
      return NextResponse.json(
        {
          success: false,
          message: 'Insufficient balance for transfer.',
          currentBalance: fromAccount.balance,
          requestedAmount: amount,
        },
        { status: 400 }
      );
    }

    const txnId = generateTxnId();
    const newFromBalance = fromAccount.balance - amount;
    const newToBalance = toAccount.balance + amount;

    await db.$transaction([
      db.transaction.create({
        data: {
          txnId,
          accountId: fromAccountId,
          type: 'transfer',
          amount,
          status: 'SUCCESS',
          description: description || `Transfer to ${toAccountNumber}`,
          toAccountId: toAccount.id,
        }
      }),
      db.transaction.create({
        data: {
          txnId: generateTxnId(),
          accountId: toAccount.id,
          type: 'deposit',
          amount,
          status: 'SUCCESS',
          description: `Transfer from ${fromAccount.accountNumber}`,
        }
      }),
      db.account.update({
        where: { id: fromAccountId },
        data: { balance: newFromBalance }
      }),
      db.account.update({
        where: { id: toAccount.id },
        data: { balance: newToBalance }
      })
    ]);

    return NextResponse.json({
      success: true,
      message: `₹${amount.toLocaleString('en-IN')} transferred successfully to account ${toAccountNumber}.`,
      transaction: {
        txnId,
        type: 'transfer',
        amount,
        status: 'SUCCESS',
        newBalance: newFromBalance,
        toAccountNumber,
      }
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Transfer failed.', error: String(error) },
      { status: 500 }
    );
  }
}
