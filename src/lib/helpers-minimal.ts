import { db } from '@/lib/db';

export function simulateDelay(): Promise<void> {
  const delay = 500 + Math.random() * 1500;
  return new Promise(resolve => setTimeout(resolve, delay));
}

export function shouldSimulateFailure(): boolean {
  return Math.random() < 0.1;
}

export async function createAuditLog(action: string, entity: string, entityId?: string, details?: string) {
  await db.auditLog.create({
    data: { action, entity, entityId, details }
  });
}
