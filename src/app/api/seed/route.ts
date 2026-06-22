import { NextResponse } from 'next/server';
import { db } from '@/lib/db';

function generateAccountNumber(): string {
  const prefix = '1001';
  const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
  return prefix + random;
}

function generateTxnId(): string {
  const prefix = 'TXN';
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return prefix + timestamp + random;
}

/**
 * @swagger
 * /api/seed:
 *   post:
 *     summary: Seed database with sample test data
 *     tags: [System]
 *     responses:
 *       200:
 *         description: Database seeded successfully
 */
export async function POST() {
  try {
    // Clear existing data first to avoid unique constraint errors
    await db.transaction.deleteMany({});
    await db.account.deleteMany({});
    await db.customer.deleteMany({});
    await db.otpVerification.deleteMany({});
    await db.auditLog.deleteMany({});

    // Create sample customer
    const customer = await db.customer.create({
      data: {
        firstName: 'Rahul',
        lastName: 'Sharma',
        dob: '1990-05-15',
        email: 'rahul.sharma@example.com',
        mobile: '9876543210',
        pan: 'ABCPS1234K',
        aadhaar: '234567890123',
        addressLine: '42, MG Road, Koramangala',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560034',
        incomeSource: 'Salary',
        salaryRange: '₹10,00,000 - ₹15,00,000',
        investmentInterests: JSON.stringify(['Mutual Funds', 'Stocks', 'PPF']),
        username: 'rahul123',
        password: 'password123',
        onboardingStep: 9,
        onboardingComplete: true,
      }
    });

    // Create account
    const account = await db.account.create({
      data: {
        accountNumber: generateAccountNumber(),
        customerId: customer.id,
        balance: 50000,
        accountType: 'SAVINGS',
        status: 'ACTIVE',
      }
    });

    // Create sample transactions
    const txnTypes = ['deposit', 'deposit', 'withdraw', 'deposit', 'withdraw', 'deposit'];
    const amounts = [10000, 25000, 5000, 20000, 3000, 5000];
    const descriptions = ['Salary Credit', 'Freelance Payment', 'ATM Withdrawal', 'Bonus Credit', 'UPI Payment', 'Interest Credit'];

    for (let i = 0; i < txnTypes.length; i++) {
      await db.transaction.create({
        data: {
          txnId: generateTxnId(),
          accountId: account.id,
          type: txnTypes[i],
          amount: amounts[i],
          status: 'SUCCESS',
          description: descriptions[i],
          createdAt: new Date(Date.now() - (txnTypes.length - i) * 24 * 60 * 60 * 1000),
        }
      });
    }

    // Create a second test customer
    const customer2 = await db.customer.create({
      data: {
        firstName: 'Priya',
        lastName: 'Patel',
        dob: '1988-11-22',
        email: 'priya.patel@example.com',
        mobile: '9876543211',
        pan: 'DEFPP5678L',
        aadhaar: '345678901234',
        addressLine: '15, Park Street',
        city: 'Mumbai',
        state: 'Maharashtra',
        pincode: '400001',
        incomeSource: 'Business',
        salaryRange: '₹15,00,000 - ₹25,00,000',
        investmentInterests: JSON.stringify(['Fixed Deposits', 'Gold', 'Real Estate']),
        username: 'priya456',
        password: 'password456',
        onboardingStep: 9,
        onboardingComplete: true,
      }
    });

    const account2 = await db.account.create({
      data: {
        accountNumber: generateAccountNumber(),
        customerId: customer2.id,
        balance: 75000,
        accountType: 'SAVINGS',
        status: 'ACTIVE',
      }
    });

    await db.transaction.create({
      data: {
        txnId: generateTxnId(),
        accountId: account2.id,
        type: 'deposit',
        amount: 75000,
        status: 'SUCCESS',
        description: 'Initial Deposit',
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Database seeded with sample data.',
      testUsers: [
        { username: 'rahul123', password: 'password123', accountNumber: account.accountNumber, balance: account.balance },
        { username: 'priya456', password: 'password456', accountNumber: account2.accountNumber, balance: account2.balance },
      ]
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'Failed to seed database.', error: String(error) },
      { status: 500 }
    );
  }
}
